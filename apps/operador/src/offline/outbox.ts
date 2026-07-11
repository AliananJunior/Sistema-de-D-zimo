import {
  Outbox,
  registrarDizimo,
  sincronizar,
  type MutacaoDizimo,
  type OutboxStorage,
  type ResultadoEnvio,
} from "@dizimo/core";
import { kv } from "../lib/armazenamento";
import { supabase } from "../lib/supabase";

const CHAVE_FILA = "outbox:dizimos";

// Liga a outbox pura do core no MMKV. A fila inteira mora numa chave só (JSON):
// o volume é pequeno (lançamentos pendentes de sync), não compensa indexar.
const storageMMKV: OutboxStorage = {
  ler: () => {
    const bruto = kv.getString(CHAVE_FILA);
    return bruto ? (JSON.parse(bruto) as MutacaoDizimo[]) : [];
  },
  gravar: (fila) => kv.set(CHAVE_FILA, JSON.stringify(fila)),
};

export const outbox = new Outbox(storageMMKV);

// Erro de conflito do Postgres (unique client_mutation_id) = já aplicada antes.
// Qualquer outro erro tratamos como falha de rede/temporária: mantém na fila.
function ehConflitoUnico(erro: unknown): boolean {
  return typeof erro === "object" && erro !== null && (erro as { code?: string }).code === "23505";
}

async function enviarMutacao(m: MutacaoDizimo): Promise<ResultadoEnvio> {
  try {
    await registrarDizimo(supabase, m.payload, m.clientMutationId);
    return { ok: true };
  } catch (erro) {
    if (ehConflitoUnico(erro)) return { ok: false, jaAplicada: true };
    return { ok: false, jaAplicada: false };
  }
}

export function sincronizarOutbox() {
  return sincronizar(outbox, enviarMutacao);
}
