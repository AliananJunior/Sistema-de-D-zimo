"use client";

import type { Comunidade } from "@dizimo/core";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { criarClienteBrowser } from "@/lib/supabase/client";

export function GerenciadorComunidades({ inicial }: { inicial: Comunidade[] }) {
  const router = useRouter();
  const supabase = criarClienteBrowser();
  const [nome, setNome] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function criar(e: React.FormEvent) {
    e.preventDefault();
    if (enviando) return;
    const limpo = nome.trim();
    if (limpo.length < 2) {
      setErro("Nome muito curto");
      return;
    }
    setErro(null);
    setEnviando(true);
    const { error } = await supabase.from("comunidades").insert({ nome: limpo });
    setEnviando(false);
    if (error) {
      // unique do banco (nome repetido) vira 23505 -> mensagem clara
      setErro(error.code === "23505" ? "Já existe uma comunidade com esse nome" : "Não deu pra criar");
      return;
    }
    setNome("");
    router.refresh();
  }

  async function apagar(c: Comunidade) {
    // apagar sempre confirma. Se tiver paroquiano, a FK (on delete restrict) barra.
    if (!confirm(`Apagar a comunidade "${c.nome}"? Isso não dá pra desfazer.`)) return;
    const { error } = await supabase.from("comunidades").delete().eq("id", c.id);
    if (error) {
      alert("Não dá pra apagar: ainda tem paroquianos nessa comunidade.");
      return;
    }
    router.refresh();
  }

  return (
    <>
      <form onSubmit={criar} className="cartao" style={{ marginBottom: 24 }}>
        <div className="campo">
          <label htmlFor="nome-com">Nova comunidade</label>
          <input id="nome-com" value={nome} onChange={(e) => setNome(e.target.value)} aria-invalid={!!erro} placeholder="Ex.: Nossa Senhora Aparecida" />
          {erro && <span className="erro-msg">{erro}</span>}
        </div>
        <button className="botao" disabled={enviando}>{enviando ? "Salvando…" : "Adicionar"}</button>
      </form>

      {inicial.length === 0 ? (
        <p style={{ color: "var(--texto-fraco)" }}>Nenhuma comunidade cadastrada ainda.</p>
      ) : (
        <table className="tabela">
          <thead><tr><th>Nome</th><th></th></tr></thead>
          <tbody>
            {inicial.map((c) => (
              <tr key={c.id}>
                <td>{c.nome}</td>
                <td style={{ textAlign: "right" }}>
                  <button className="botao botao-fantasma" onClick={() => apagar(c)}>Apagar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
