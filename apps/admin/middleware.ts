import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

type CookieGravar = { name: string; value: string; options: CookieOptions };

// Renova a sessão a cada request e barra quem não tá logado fora do /login.
// (Não decide papel aqui — isso a RLS e as páginas resolvem; middleware só cuida
// de "tem sessão ou não".)
export async function middleware(req: NextRequest) {
  let res = NextResponse.next({ request: req });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => req.cookies.getAll(),
        setAll: (lista: CookieGravar[]) => {
          lista.forEach(({ name, value }) => req.cookies.set(name, value));
          res = NextResponse.next({ request: req });
          lista.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
        },
      },
    },
  );

  const { data: { user } } = await supabase.auth.getUser();
  const noLogin = req.nextUrl.pathname.startsWith("/login");

  if (!user && !noLogin) {
    return NextResponse.redirect(new URL("/login", req.url));
  }
  if (user && noLogin) {
    return NextResponse.redirect(new URL("/", req.url));
  }
  return res;
}

export const config = {
  // roda em tudo menos assets estáticos
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
