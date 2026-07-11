import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Fábrica do cliente. Recebe SÓ url + anon key — a service key não existe aqui
// e não pode existir: app não fala com serviço privilegiado, isso é papel da Edge Function.
// Cada app injeta o storage de sessão dele (AsyncStorage no RN, cookies no Next).

export interface OpcoesCliente {
  url: string;
  anonKey: string;
  storage?: {
    getItem: (k: string) => string | null | Promise<string | null>;
    setItem: (k: string, v: string) => void | Promise<void>;
    removeItem: (k: string) => void | Promise<void>;
  };
}

export function criarClienteSupabase({ url, anonKey, storage }: OpcoesCliente): SupabaseClient {
  return createClient(url, anonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      ...(storage ? { storage } : {}),
    },
  });
}
