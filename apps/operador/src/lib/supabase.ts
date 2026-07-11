import { criarClienteSupabase } from "@dizimo/core";
import { armazenamentoAuth } from "./armazenamento";

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const anonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!url || !anonKey) {
  // falha cedo e claro — melhor do que tela branca com "network error" críptico
  throw new Error("Faltam EXPO_PUBLIC_SUPABASE_URL / _ANON_KEY no .env");
}

export const supabase = criarClienteSupabase({ url, anonKey, storage: armazenamentoAuth });
