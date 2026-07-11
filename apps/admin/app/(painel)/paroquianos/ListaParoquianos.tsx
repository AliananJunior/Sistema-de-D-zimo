"use client";

import type { Comunidade, Paroquiano } from "@dizimo/core";
import { arquivarParoquiano, chaves, listarParoquianos } from "@dizimo/core";
import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { criarClienteBrowser } from "@/lib/supabase/client";

export function ListaParoquianos({ comunidades }: { comunidades: Comunidade[] }) {
  const supabase = useMemo(() => criarClienteBrowser(), []);
  const qc = useQueryClient();
  const [comunidadeId, setComunidadeId] = useState(comunidades[0]?.id ?? "");
  const [busca, setBusca] = useState("");

  const q = useInfiniteQuery({
    queryKey: chaves.paroquianos(comunidadeId, busca),
    enabled: !!comunidadeId,
    initialPageParam: 0,
    queryFn: ({ pageParam }) => listarParoquianos(supabase, comunidadeId, busca, pageParam),
    getNextPageParam: (u) => u.proximaPagina,
  });

  const itens = useMemo(() => q.data?.pages.flatMap((p) => p.itens) ?? [], [q.data]);

  async function arquivar(p: Paroquiano) {
    // soft delete, mas ainda confirma — some da lista, histórico fica
    if (!confirm(`Arquivar ${p.nome}? Ele sai da lista, mas o histórico de dízimo permanece.`)) return;
    await arquivarParoquiano(supabase, p.id);
    qc.invalidateQueries({ queryKey: ["paroquianos", comunidadeId] });
  }

  return (
    <>
      <div style={{ display: "flex", gap: 12, marginBottom: 16 }}>
        <select value={comunidadeId} onChange={(e) => setComunidadeId(e.target.value)} style={sel}>
          {comunidades.map((c) => (
            <option key={c.id} value={c.id}>{c.nome}</option>
          ))}
        </select>
        <input
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Buscar por nome…"
          style={{ ...sel, flex: 1 }}
        />
      </div>

      {q.isLoading ? (
        <p style={{ color: "var(--texto-fraco)" }}>Carregando…</p>
      ) : q.isError ? (
        <div className="cartao">
          <p>Deu ruim ao carregar.</p>
          <button className="botao" onClick={() => q.refetch()}>Tentar de novo</button>
        </div>
      ) : itens.length === 0 ? (
        <p style={{ color: "var(--texto-fraco)" }}>{busca ? "Ninguém com esse nome." : "Nenhum paroquiano nesta comunidade."}</p>
      ) : (
        <>
          <table className="tabela">
            <thead><tr><th>Nome</th><th>Telefone</th><th></th></tr></thead>
            <tbody>
              {itens.map((p) => (
                <tr key={p.id}>
                  <td>{p.nome}</td>
                  <td>{p.telefone ?? "—"}</td>
                  <td style={{ textAlign: "right" }}>
                    <button className="botao botao-fantasma" onClick={() => arquivar(p)}>Arquivar</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {q.hasNextPage && (
            <button className="botao botao-fantasma" style={{ marginTop: 16 }} onClick={() => q.fetchNextPage()} disabled={q.isFetchingNextPage}>
              {q.isFetchingNextPage ? "Carregando…" : "Carregar mais"}
            </button>
          )}
        </>
      )}
    </>
  );
}

const sel: React.CSSProperties = {
  padding: 12,
  borderRadius: 10,
  border: "1px solid var(--borda)",
  fontSize: 15,
  background: "var(--branco)",
};
