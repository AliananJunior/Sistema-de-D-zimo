import { NextResponse } from "next/server";
import { criarClienteServidor } from "@/lib/supabase/server";
import { gravarConfig, validarConfig } from "@/lib/config-local";

// Grava o .env local. Só admin logado pode — é a mesma trava do painel, senão
// qualquer request escreveria arquivo no servidor. A RLS não cobre isto (é FS).
export async function POST(req: Request) {
  const supabase = criarClienteServidor();
  const { data: perfil } = await supabase.from("perfis").select("papel").maybeSingle();
  if (!perfil || perfil.papel !== "admin") {
    return NextResponse.json({ erro: "não autorizado" }, { status: 403 });
  }

  let corpo: { url?: string; anonKey?: string };
  try {
    corpo = await req.json();
  } catch {
    return NextResponse.json({ erro: "json inválido" }, { status: 400 });
  }

  const url = corpo.url?.trim() ?? "";
  const anonKey = corpo.anonKey?.trim() ?? "";
  const invalido = validarConfig({ url, anonKey });
  if (invalido) return NextResponse.json({ erro: invalido }, { status: 400 });

  try {
    gravarConfig({ url, anonKey });
  } catch {
    return NextResponse.json({ erro: "não deu pra gravar o .env" }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
