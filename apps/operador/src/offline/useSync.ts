import { chaves } from "@dizimo/core";
import { onlineManager, useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useState } from "react";
import { outbox, sincronizarOutbox } from "./outbox";

// Dispara o sync quando a conexão volta e expõe quantos itens ainda faltam,
// pra UI mostrar "3 lançamentos aguardando internet".
export function useSync() {
  const qc = useQueryClient();
  const [pendentes, setPendentes] = useState(() => outbox.listar().length);
  const [sincronizando, setSincronizando] = useState(false);

  const rodar = useCallback(async () => {
    if (outbox.vazia) return;
    setSincronizando(true);
    try {
      const r = await sincronizarOutbox();
      setPendentes(r.pendentes);
      // enviou algo? invalida as grades pra refletir o que subiu
      if (r.enviadas > 0) qc.invalidateQueries({ queryKey: ["grade"] });
    } finally {
      setSincronizando(false);
    }
  }, [qc]);

  useEffect(() => {
    // toda vez que o RN avisa que voltou a ter rede, tenta drenar a fila
    const desinscrever = onlineManager.subscribe((online) => {
      if (online) void rodar();
    });
    void rodar(); // e tenta já na montagem, caso tenha aberto o app online
    return desinscrever;
  }, [rodar]);

  return { pendentes, sincronizando, sincronizarAgora: rodar, atualizarPendentes: () => setPendentes(outbox.listar().length) };
}
