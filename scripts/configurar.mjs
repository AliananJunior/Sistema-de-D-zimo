// Configurador interativo. Pergunta as chaves do Supabase e escreve os .env
// dos dois apps. Se tu quiser, já conecta o projeto e aplica migrations + função.
//
//   pnpm configurar
//
// A ideia é não precisar caçar arquivo: responde as perguntas e tá pronto.

import { execSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { createInterface } from "node:readline/promises";
import { fileURLToPath } from "node:url";

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const rl = createInterface({ input: process.stdin, output: process.stdout });

const perguntar = async (texto, obrigatorio = true) => {
  while (true) {
    const resposta = (await rl.question(texto)).trim();
    if (resposta || !obrigatorio) return resposta;
    console.log("  ↳ precisa responder isso.\n");
  }
};

const simNao = async (texto) => {
  const r = (await rl.question(`${texto} (s/N) `)).trim().toLowerCase();
  return r === "s" || r === "sim";
};

console.log("\n── Configuração do Sistema de Dízimo ──\n");
console.log("Pega em Supabase → Project Settings → API.\n");

const url = await perguntar("URL do projeto (https://xxxx.supabase.co): ");
const anon = await perguntar("anon public key: ");

// escreve os .env dos dois apps — cada framework tem seu prefixo de env
writeFileSync(
  resolve(raiz, "apps/operador/.env"),
  `EXPO_PUBLIC_SUPABASE_URL=${url}\nEXPO_PUBLIC_SUPABASE_ANON_KEY=${anon}\n`,
);
writeFileSync(
  resolve(raiz, "apps/admin/.env"),
  `NEXT_PUBLIC_SUPABASE_URL=${url}\nNEXT_PUBLIC_SUPABASE_ANON_KEY=${anon}\n`,
);
console.log("\n✓ .env escritos em apps/operador e apps/admin.\n");

// parte opcional: subir o banco. Precisa de mais poderes (token + senha do banco).
const querBanco = await simNao("Conectar o banco agora (aplicar migrations + deploy da Edge Function)?");
if (querBanco) {
  // ref é o subdomínio da URL
  const ref = new URL(url).hostname.split(".")[0];
  console.log("\nPega o token em https://supabase.com/dashboard/account/tokens");
  const token = await perguntar("Access token do Supabase: ");
  const senhaBanco = await perguntar("Senha do banco (a que definiste ao criar o projeto): ");

  const env = { ...process.env, SUPABASE_ACCESS_TOKEN: token };
  const rodar = (cmd) => {
    console.log(`\n$ ${cmd}`);
    execSync(cmd, { cwd: raiz, stdio: "inherit", env });
  };

  try {
    rodar(`npx supabase link --project-ref ${ref} --password "${senhaBanco}"`);
    rodar("npx supabase db push");
    rodar("npx supabase functions deploy provisionar-operador");
    console.log("\n✓ Banco no ar: tabelas, RLS, funções e a Edge Function.");
    console.log("  O primeiro admin NÃO foi criado (seed só roda no local).");
    console.log("  Cria o admin zero pelo dashboard: Authentication → Add user,");
    console.log("  depois no SQL editor insere o perfil admin (ver README).");
  } catch {
    console.log("\n✗ Algo falhou no Supabase CLI. Roda os comandos à mão (ver README).");
  }
}

console.log("\nPronto. Agora:");
console.log("  pnpm --filter @dizimo/admin dev      # painel em http://localhost:3001");
console.log("  pnpm --filter @dizimo/operador dev   # Expo (abre no celular via QR)\n");

rl.close();
