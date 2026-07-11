import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";

type CookieGravar = { name: string; value: string; options: CookieOptions };

// Cliente pra Server Components / Route Handlers. Lê a sessão dos cookies.
// Só anon key — nada de service key no app.
export function criarClienteServidor() {
  const cookieStore = cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (lista: CookieGravar[]) => {
          // em Server Component puro isso pode falhar (read-only); o middleware
          // é quem renova o cookie de verdade, então engole o erro aqui.
          try {
            lista.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
          } catch {}
        },
      },
    },
  );
}
