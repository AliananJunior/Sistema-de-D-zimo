import Link from "next/link";
import { redirect } from "next/navigation";
import { criarClienteServidor } from "@/lib/supabase/server";

const NAV = [
  { href: "/", rotulo: "Início" },
  { href: "/comunidades", rotulo: "Comunidades" },
  { href: "/paroquianos", rotulo: "Paroquianos" },
  { href: "/operadores", rotulo: "Operadores" },
  { href: "/relatorios", rotulo: "Relatórios" },
  { href: "/configuracoes", rotulo: "Configurações" },
];

export default async function PainelLayout({ children }: { children: React.ReactNode }) {
  const supabase = criarClienteServidor();

  // só admin entra no painel. Operador que tentar cai pro login.
  const { data: perfil } = await supabase.from("perfis").select("papel, nome").maybeSingle();
  if (!perfil || perfil.papel !== "admin") redirect("/login");

  return (
    <div style={{ display: "grid", gridTemplateColumns: "230px 1fr", minHeight: "100vh" }}>
      <aside style={{ background: "var(--azul-900)", padding: "24px 16px", color: "var(--branco)" }}>
        <h2 style={{ color: "var(--ouro)", marginTop: 0 }}>Dízimo</h2>
        <p style={{ color: "var(--azul-100)", fontSize: 13, marginTop: -8 }}>{perfil.nome}</p>
        <nav style={{ display: "flex", flexDirection: "column", gap: 4, marginTop: 20 }}>
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              style={{ color: "var(--azul-100)", padding: "10px 12px", borderRadius: 8 }}
            >
              {item.rotulo}
            </Link>
          ))}
        </nav>
      </aside>
      <main style={{ padding: 32, maxWidth: 1000 }}>{children}</main>
    </div>
  );
}
