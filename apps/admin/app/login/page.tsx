"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { criarClienteBrowser } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function entrar(e: React.FormEvent) {
    e.preventDefault();
    if (enviando) return; // trava clique duplo
    setErro(null);
    setEnviando(true);
    const supabase = criarClienteBrowser();
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: senha });
    setEnviando(false);
    if (error) {
      setErro("E-mail ou senha incorretos.");
      return;
    }
    // recarrega no server pra o middleware pegar a sessão nova
    router.replace("/");
    router.refresh();
  }

  return (
    <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "var(--azul-900)" }}>
      <form onSubmit={entrar} className="cartao" style={{ width: 360 }}>
        <h1 style={{ textAlign: "center", color: "var(--ouro)", margin: "0 0 4px" }}>Dízimo</h1>
        <p style={{ textAlign: "center", color: "var(--texto-fraco)", marginTop: 0 }}>Painel administrativo</p>

        <div className="campo">
          <label htmlFor="email">E-mail</label>
          <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        </div>
        <div className="campo">
          <label htmlFor="senha">Senha</label>
          <input id="senha" type="password" value={senha} onChange={(e) => setSenha(e.target.value)} autoComplete="current-password" />
        </div>

        {erro && <p style={{ color: "var(--erro)" }}>{erro}</p>}

        <button className="botao" style={{ width: "100%" }} disabled={enviando}>
          {enviando ? "Entrando…" : "Entrar"}
        </button>
      </form>
    </main>
  );
}
