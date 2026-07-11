"use client";

import type { Comunidade, Perfil } from "@dizimo/core";
import { provisionarOperadorSchema } from "@dizimo/core";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { criarClienteBrowser } from "@/lib/supabase/client";

// Perfil + as comunidades já vinculadas (pra montar as checkboxes na aprovação).
export interface OperadorComVinculos extends Perfil {
  comunidade_ids: string[];
}

export function GerenciadorOperadores({
  operadores,
  comunidades,
}: {
  operadores: OperadorComVinculos[];
  comunidades: Comunidade[];
}) {
  const router = useRouter();
  const supabase = criarClienteBrowser();
  const [aviso, setAviso] = useState<{ texto: string; erro?: boolean } | null>(null);
  const [ocupado, setOcupado] = useState<string | null>(null);

  function notificar(texto: string, erro = false) {
    setAviso({ texto, erro });
    setTimeout(() => setAviso(null), 3000);
  }

  // Aprovar: promove pra 'ativo' e grava os vínculos de comunidade escolhidos.
  async function aprovar(perfilId: string, comunidadeIds: string[]) {
    if (comunidadeIds.length === 0) {
      notificar("Escolhe ao menos uma comunidade pro operador", true);
      return;
    }
    setOcupado(perfilId);
    try {
      const { error: e1 } = await supabase.from("perfis").update({ status: "ativo" }).eq("id", perfilId);
      if (e1) throw e1;
      const linhas = comunidadeIds.map((cid) => ({ perfil_id: perfilId, comunidade_id: cid }));
      const { error: e2 } = await supabase.from("operador_comunidade").upsert(linhas);
      if (e2) throw e2;
      notificar("Operador liberado");
      router.refresh();
    } catch {
      notificar("Não deu pra liberar", true);
    } finally {
      setOcupado(null);
    }
  }

  async function alternarStatus(perfilId: string, novo: "ativo" | "suspenso") {
    setOcupado(perfilId);
    const { error } = await supabase.from("perfis").update({ status: novo }).eq("id", perfilId);
    setOcupado(null);
    if (error) return notificar("Não deu pra atualizar", true);
    notificar(novo === "suspenso" ? "Operador suspenso" : "Operador reativado");
    router.refresh();
  }

  const pendentes = operadores.filter((o) => o.status === "pendente");
  const demais = operadores.filter((o) => o.status !== "pendente");

  return (
    <>
      {aviso && (
        <div className="cartao" style={{ borderColor: aviso.erro ? "var(--erro)" : "var(--sucesso)", marginBottom: 16 }}>
          {aviso.texto}
        </div>
      )}

      <NovoOperador supabase={supabase} aoCriar={() => router.refresh()} notificar={notificar} />

      <h2 style={{ marginTop: 32 }}>Aguardando aprovação</h2>
      {pendentes.length === 0 ? (
        <p style={{ color: "var(--texto-fraco)" }}>Ninguém pendente por aqui.</p>
      ) : (
        pendentes.map((op) => (
          <CartaoAprovacao
            key={op.id}
            operador={op}
            comunidades={comunidades}
            ocupado={ocupado === op.id}
            aoAprovar={aprovar}
          />
        ))
      )}

      <h2 style={{ marginTop: 32 }}>Operadores</h2>
      {demais.length === 0 ? (
        <p style={{ color: "var(--texto-fraco)" }}>Nenhum operador ativo ainda.</p>
      ) : (
        <table className="tabela">
          <thead>
            <tr><th>Nome</th><th>Status</th><th></th></tr>
          </thead>
          <tbody>
            {demais.map((op) => (
              <tr key={op.id}>
                <td>{op.nome}</td>
                <td><span className={`selo selo-${op.status}`}>{op.status}</span></td>
                <td style={{ textAlign: "right" }}>
                  {op.status === "ativo" ? (
                    <button className="botao botao-fantasma" disabled={ocupado === op.id} onClick={() => alternarStatus(op.id, "suspenso")}>
                      Suspender
                    </button>
                  ) : (
                    <button className="botao botao-fantasma" disabled={ocupado === op.id} onClick={() => alternarStatus(op.id, "ativo")}>
                      Reativar
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}

function CartaoAprovacao({
  operador,
  comunidades,
  ocupado,
  aoAprovar,
}: {
  operador: OperadorComVinculos;
  comunidades: Comunidade[];
  ocupado: boolean;
  aoAprovar: (id: string, ids: string[]) => void;
}) {
  const [marcadas, setMarcadas] = useState<string[]>([]);

  function alternar(id: string) {
    setMarcadas((atual) => (atual.includes(id) ? atual.filter((x) => x !== id) : [...atual, id]));
  }

  return (
    <div className="cartao" style={{ marginBottom: 12 }}>
      <strong>{operador.nome}</strong>
      <p style={{ color: "var(--texto-fraco)", margin: "4px 0 12px" }}>Escolhe as comunidades que ele vai atender:</p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
        {comunidades.map((c) => (
          <label key={c.id} style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <input type="checkbox" checked={marcadas.includes(c.id)} onChange={() => alternar(c.id)} />
            {c.nome}
          </label>
        ))}
      </div>
      <button className="botao" style={{ marginTop: 14 }} disabled={ocupado} onClick={() => aoAprovar(operador.id, marcadas)}>
        {ocupado ? "Liberando…" : "Aprovar operador"}
      </button>
    </div>
  );
}

// Provisiona operador novo. NÃO cria usuário no client — chama a Edge Function,
// que tem a service key. Aqui só mandamos nome/email/senha.
function NovoOperador({
  supabase,
  aoCriar,
  notificar,
}: {
  supabase: ReturnType<typeof criarClienteBrowser>;
  aoCriar: () => void;
  notificar: (t: string, erro?: boolean) => void;
}) {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erros, setErros] = useState<Record<string, string>>({});
  const [enviando, setEnviando] = useState(false);

  async function criar(e: React.FormEvent) {
    e.preventDefault();
    if (enviando) return;

    const parsed = provisionarOperadorSchema.safeParse({ nome, email, senha });
    if (!parsed.success) {
      const campo: Record<string, string> = {};
      for (const i of parsed.error.issues) campo[String(i.path[0])] = i.message;
      setErros(campo);
      return;
    }
    setErros({});
    setEnviando(true);

    const { error } = await supabase.functions.invoke("provisionar-operador", { body: parsed.data });
    setEnviando(false);
    if (error) {
      // 409 do servidor vira mensagem humana; sem vazar detalhe interno
      notificar("Não deu pra cadastrar (e-mail já usado?)", true);
      return;
    }
    setNome(""); setEmail(""); setSenha("");
    notificar("Operador cadastrado — já aparece pra aprovar");
    aoCriar();
  }

  return (
    <form onSubmit={criar} className="cartao">
      <h2 style={{ marginTop: 0 }}>Cadastrar operador</h2>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <div className="campo">
          <label htmlFor="nome">Nome</label>
          <input id="nome" value={nome} onChange={(e) => setNome(e.target.value)} aria-invalid={!!erros.nome} />
          {erros.nome && <span className="erro-msg">{erros.nome}</span>}
        </div>
        <div className="campo">
          <label htmlFor="op-email">E-mail</label>
          <input id="op-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!erros.email} />
          {erros.email && <span className="erro-msg">{erros.email}</span>}
        </div>
      </div>
      <div className="campo">
        <label htmlFor="op-senha">Senha provisória</label>
        <input id="op-senha" type="text" value={senha} onChange={(e) => setSenha(e.target.value)} aria-invalid={!!erros.senha} />
        {erros.senha && <span className="erro-msg">{erros.senha}</span>}
      </div>
      <button className="botao" disabled={enviando}>{enviando ? "Cadastrando…" : "Cadastrar"}</button>
    </form>
  );
}
