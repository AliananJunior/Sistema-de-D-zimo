// Cria o usuário do operador no Auth e o perfil como 'pendente'.
// Roda no servidor porque usa a SERVICE ROLE KEY — essa chave JAMAIS vai pro app.
// Fluxo: admin (logado) chama -> a gente valida que é admin -> cria auth user + perfil pendente.
// Depois o admin aprova (status -> 'ativo') e vincula as comunidades pela própria RLS.

import { createClient } from "jsr:@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "content-type": "application/json" },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ erro: "método não permitido" }, 405);

  const auth = req.headers.get("Authorization");
  if (!auth) return json({ erro: "sem token" }, 401);

  // cliente "como o chamador": herda o JWT pra descobrir QUEM é e se é admin
  const comoChamador = createClient(SUPABASE_URL, ANON_KEY, {
    global: { headers: { Authorization: auth } },
  });

  const { data: souAdmin, error: erroAdmin } = await comoChamador.rpc("fn_sou_admin");
  if (erroAdmin) return json({ erro: "falha ao checar permissão" }, 500);
  if (!souAdmin) return json({ erro: "só admin provisiona operador" }, 403);

  let corpo: { nome?: string; email?: string; senha?: string };
  try {
    corpo = await req.json();
  } catch {
    return json({ erro: "json inválido" }, 400);
  }

  const nome = corpo.nome?.trim();
  const email = corpo.email?.trim().toLowerCase();
  const senha = corpo.senha;
  if (!nome || !email || !senha || senha.length < 8) {
    return json({ erro: "nome, email e senha (mín. 8) são obrigatórios" }, 400);
  }

  // aqui sim a service key: só o servidor cria usuário no Auth
  const admin = createClient(SUPABASE_URL, SERVICE_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { data: criado, error: erroCriar } = await admin.auth.admin.createUser({
    email,
    password: senha,
    email_confirm: true, // operador de paróquia não vai confirmar e-mail à mão
  });
  // e-mail repetido é conflito de negócio, não erro 500
  if (erroCriar || !criado.user) {
    const dup = erroCriar?.message?.toLowerCase().includes("already");
    return json({ erro: dup ? "e-mail já cadastrado" : "falha ao criar usuário" }, dup ? 409 : 400);
  }

  const { data: perfil, error: erroPerfil } = await admin
    .from("perfis")
    .insert({ user_id: criado.user.id, nome, papel: "operador", status: "pendente" })
    .select("id, nome, status")
    .single();

  // deu ruim no perfil: desfaz o usuário pra não deixar órfão no Auth
  if (erroPerfil) {
    await admin.auth.admin.deleteUser(criado.user.id);
    return json({ erro: "falha ao criar perfil" }, 400);
  }

  return json({ perfil }, 201);
});
