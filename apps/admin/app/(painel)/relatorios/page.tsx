import type { Comunidade } from "@dizimo/core";
import { centavosParaReais, MESES_ABREV, relatorioComunidade } from "@dizimo/core";
import { criarClienteServidor } from "@/lib/supabase/server";
import { FiltroRelatorio } from "./FiltroRelatorio";

export default async function RelatoriosPage({
  searchParams,
}: {
  searchParams: { comunidade?: string; ano?: string };
}) {
  const supabase = criarClienteServidor();
  const { data: comunidades } = await supabase.from("comunidades").select("*").order("nome");

  const comunidadeId = searchParams.comunidade;
  const ano = Number(searchParams.ano) || new Date().getFullYear();

  return (
    <>
      <h1>Relatórios</h1>
      <FiltroRelatorio comunidades={(comunidades ?? []) as Comunidade[]} />

      {!comunidadeId ? (
        <p style={{ color: "var(--texto-fraco)" }}>Escolhe uma comunidade pra ver o resumo do ano.</p>
      ) : (
        <ResumoAno supabase={supabase} comunidadeId={comunidadeId} ano={ano} />
      )}
    </>
  );
}

async function ResumoAno({
  supabase,
  comunidadeId,
  ano,
}: {
  supabase: ReturnType<typeof criarClienteServidor>;
  comunidadeId: string;
  ano: number;
}) {
  const anual = await relatorioComunidade(supabase, comunidadeId, ano);

  // um resumo por mês pra enxergar a sazonalidade da comunidade
  const meses = await Promise.all(
    Array.from({ length: 12 }, (_, i) => relatorioComunidade(supabase, comunidadeId, ano, i + 1, i + 1)),
  );

  return (
    <>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16 }}>
        <Metrica rotulo={`Arrecadado em ${ano}`} valor={centavosParaReais(anual.total_centavos)} destaque />
        <Metrica rotulo="Dizimistas" valor={String(anual.qtd_dizimistas)} />
        <Metrica rotulo="Lançamentos" valor={String(anual.qtd_lancamentos)} />
      </div>

      <table className="tabela" style={{ marginTop: 24 }}>
        <thead>
          <tr><th>Mês</th><th>Total</th><th>Lançamentos</th></tr>
        </thead>
        <tbody>
          {meses.map((m, i) => (
            <tr key={i}>
              <td>{MESES_ABREV[i]}</td>
              <td>{m.total_centavos > 0 ? centavosParaReais(m.total_centavos) : "—"}</td>
              <td>{m.qtd_lancamentos}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

function Metrica({ rotulo, valor, destaque }: { rotulo: string; valor: string; destaque?: boolean }) {
  return (
    <div className="cartao">
      <div style={{ color: "var(--texto-fraco)", fontSize: 13 }}>{rotulo}</div>
      <div style={{ fontSize: 26, fontWeight: 700, color: destaque ? "var(--ouro)" : "var(--azul-900)", fontFamily: "Spectral, serif" }}>
        {valor}
      </div>
    </div>
  );
}
