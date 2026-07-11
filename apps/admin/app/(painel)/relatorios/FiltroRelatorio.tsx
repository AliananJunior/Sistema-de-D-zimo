"use client";

import type { Comunidade } from "@dizimo/core";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

// Filtro que empurra a seleção pra querystring — o server component relê e
// recalcula. Simples e sem estado duplicado.
export function FiltroRelatorio({ comunidades }: { comunidades: Comunidade[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  function trocar(chave: string, valor: string) {
    const p = new URLSearchParams(params);
    p.set(chave, valor);
    router.replace(`${pathname}?${p.toString()}`);
  }

  const anoAtual = new Date().getFullYear();
  const anos = Array.from({ length: 5 }, (_, i) => anoAtual - i);

  return (
    <div style={{ display: "flex", gap: 12, marginBottom: 20 }}>
      <select value={params.get("comunidade") ?? ""} onChange={(e) => trocar("comunidade", e.target.value)} style={sel}>
        <option value="">Selecione a comunidade</option>
        {comunidades.map((c) => (
          <option key={c.id} value={c.id}>{c.nome}</option>
        ))}
      </select>

      <select value={params.get("ano") ?? String(anoAtual)} onChange={(e) => trocar("ano", e.target.value)} style={sel}>
        {anos.map((a) => (
          <option key={a} value={a}>{a}</option>
        ))}
      </select>
    </div>
  );
}

const sel: React.CSSProperties = {
  padding: 12,
  borderRadius: 10,
  border: "1px solid var(--borda)",
  fontSize: 15,
  background: "var(--branco)",
};
