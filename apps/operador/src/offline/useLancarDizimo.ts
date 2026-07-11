import { chaves, dizimoSchema, type CelulaGrade, type DizimoInput } from "@dizimo/core";
import { useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";
import { outbox } from "./outbox";
import { sincronizarOutbox } from "./outbox";

// Lançar dízimo é a operação que PRECISA funcionar sem sinal.
// Estratégia: valida -> enfileira na outbox (com id do device) -> atualiza a grade
// na hora (otimista) -> tenta sincronizar. Se tiver rede, some da fila; se não,
// fica lá esperando o useSync drenar quando voltar. Nada se perde, nada duplica.
export function useLancarDizimo(paroquianoId: string, ano: number) {
  const qc = useQueryClient();

  return useCallback(
    async (mes: number, valorCentavos: number) => {
      const input: DizimoInput = { paroquiano_id: paroquianoId, ano, mes, valor_centavos: valorCentavos };
      // valida de novo aqui — o hook é a fronteira da regra de negócio
      dizimoSchema.parse(input);

      const clientMutationId =
        globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      outbox.enfileirar(clientMutationId, input);

      // otimista: soma já aparece na célula antes mesmo de subir pro servidor
      qc.setQueryData<CelulaGrade[]>(chaves.grade(paroquianoId, ano), (atual) => {
        const base = atual ?? [];
        const existente = base.find((c) => c.mes === mes);
        if (existente) {
          return base.map((c) =>
            c.mes === mes
              ? { ...c, total_centavos: c.total_centavos + valorCentavos, qtd_lancamentos: c.qtd_lancamentos + 1 }
              : c,
          );
        }
        return [...base, { mes, total_centavos: valorCentavos, qtd_lancamentos: 1 }];
      });

      // tenta subir agora; se falhar por rede, o item continua na fila
      await sincronizarOutbox();
      qc.invalidateQueries({ queryKey: chaves.lancamentosMes(paroquianoId, ano, mes) });
    },
    [qc, paroquianoId, ano],
  );
}
