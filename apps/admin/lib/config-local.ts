import { writeFileSync } from "node:fs";
import { resolve } from "node:path";

// O "arquivo local" das configs é o próprio .env do admin — ignorado pelo git.
// A tela de Configurações lê e regrava ele; nenhum valor entra no código.
const caminhoEnv = resolve(process.cwd(), ".env");

export type ConfigSupabase = { url: string; anonKey: string };

// process.env já reflete o .env carregado no boot — é o que a app usa de fato.
export function lerConfig(): ConfigSupabase {
  return {
    url: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
    anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
  };
}

// Mesma validação que roda no browser, repetida no servidor: a UI é conveniência,
// quem não pode deixar passar lixo é a borda que grava o arquivo.
export function validarConfig({ url, anonKey }: ConfigSupabase): string | null {
  if (!/^https:\/\/[^\s]+\.[^\s]+$/.test(url)) {
    return "A URL tem que ser tipo https://xxxx.supabase.co";
  }
  if (!anonKey.startsWith("ey") || anonKey.length < 40) {
    return "A anon key não parece válida (é aquele token comprido que começa com 'ey').";
  }
  return null;
}

export function gravarConfig({ url, anonKey }: ConfigSupabase) {
  // Só chaves PÚBLICAS moram aqui. A service key jamais — ela vive na Edge Function.
  const conteudo =
    "# Só chaves PÚBLICAS. A secret/service key NUNCA entra aqui.\n" +
    `NEXT_PUBLIC_SUPABASE_URL=${url}\n` +
    `NEXT_PUBLIC_SUPABASE_ANON_KEY=${anonKey}\n`;
  writeFileSync(caminhoEnv, conteudo);
}
