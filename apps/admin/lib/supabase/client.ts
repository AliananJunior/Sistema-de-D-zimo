import { createBrowserClient } from "@supabase/ssr";

// Cliente do lado do browser, pras mutações interativas (aprovar, cadastrar).
export function criarClienteBrowser() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}
