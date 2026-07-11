import Link from "next/link";
import { criarClienteServidor } from "@/lib/supabase/server";

// Painel de resumo. Números vêm com count exato, sem puxar as linhas.
export default async function Inicio() {
  const supabase = criarClienteServidor();

  const [comunidades, paroquianos, pendentes] = await Promise.all([
    supabase.from("comunidades").select("*", { count: "exact", head: true }),
    supabase.from("paroquianos").select("*", { count: "exact", head: true }).is("arquivado_em", null),
    supabase.from("perfis").select("*", { count: "exact", head: true }).eq("status", "pendente"),
  ]);

  return (
    <>
      <h1>Visão geral</h1>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginTop: 20 }}>
        <Metrica rotulo="Comunidades" valor={comunidades.count ?? 0} />
        <Metrica rotulo="Paroquianos ativos" valor={paroquianos.count ?? 0} />
        <Metrica rotulo="Operadores a aprovar" valor={pendentes.count ?? 0} destaque />
      </div>

      {(pendentes.count ?? 0) > 0 && (
        <p style={{ marginTop: 20 }}>
          Tem operador esperando liberação. <Link href="/operadores">Revisar agora →</Link>
        </p>
      )}
    </>
  );
}

function Metrica({ rotulo, valor, destaque }: { rotulo: string; valor: number; destaque?: boolean }) {
  return (
    <div className="cartao">
      <div style={{ color: "var(--texto-fraco)", fontSize: 13 }}>{rotulo}</div>
      <div style={{ fontSize: 34, fontWeight: 700, color: destaque && valor > 0 ? "var(--ouro)" : "var(--azul-900)" }}>
        {valor}
      </div>
    </div>
  );
}
