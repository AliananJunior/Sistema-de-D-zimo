"use client";

import { useState } from "react";
import type { ConfigSupabase } from "@/lib/config-local";

export function FormularioConfiguracoes({ inicial }: { inicial: ConfigSupabase }) {
  const [url, setUrl] = useState(inicial.url);
  const [anonKey, setAnonKey] = useState(inicial.anonKey);
  const [erro, setErro] = useState<string | null>(null);
  const [salvo, setSalvo] = useState(false);
  const [enviando, setEnviando] = useState(false);

  async function salvar(e: React.FormEvent) {
    e.preventDefault();
    if (enviando) return;
    setErro(null);
    setSalvo(false);

    // validação de entrada; a outra ponta (route handler + config-local) revalida
    const u = url.trim();
    const k = anonKey.trim();
    if (!/^https:\/\/[^\s]+\.[^\s]+$/.test(u)) {
      setErro("A URL tem que ser tipo https://xxxx.supabase.co");
      return;
    }
    if (!k.startsWith("ey") || k.length < 40) {
      setErro("A anon key é o token comprido que começa com 'ey'.");
      return;
    }

    setEnviando(true);
    const resp = await fetch("/configuracoes/salvar", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ url: u, anonKey: k }),
    });
    setEnviando(false);

    if (!resp.ok) {
      const corpo = await resp.json().catch(() => ({}));
      setErro(corpo.erro ?? "Não deu pra salvar.");
      return;
    }
    setSalvo(true);
  }

  return (
    <form onSubmit={salvar} className="cartao" style={{ maxWidth: 620 }}>
      <div className="campo">
        <label htmlFor="cfg-url">URL do projeto Supabase</label>
        <input
          id="cfg-url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          aria-invalid={!!erro}
          placeholder="https://xxxx.supabase.co"
        />
      </div>

      <div className="campo">
        <label htmlFor="cfg-anon">Anon public key</label>
        <input
          id="cfg-anon"
          value={anonKey}
          onChange={(e) => setAnonKey(e.target.value)}
          aria-invalid={!!erro}
          placeholder="eyJhbGciOi..."
        />
        {erro && <span className="erro-msg">{erro}</span>}
      </div>

      <button className="botao" disabled={enviando}>
        {enviando ? "Salvando…" : "Salvar"}
      </button>

      {salvo && (
        // NEXT_PUBLIC_* entra no bundle na inicialização, então mudança de .env
        // só vale valer depois de reiniciar o servidor. Melhor avisar do que enganar.
        <p style={{ color: "var(--sucesso)", marginBottom: 0 }}>
          ✓ Salvo no <code>.env</code>. Reinicie o servidor (<code>pnpm dev</code>) pra
          aplicar — as chaves entram no app na inicialização.
        </p>
      )}
    </form>
  );
}
