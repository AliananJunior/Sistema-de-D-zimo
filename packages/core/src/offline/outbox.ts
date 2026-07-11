import type { DizimoInput } from "../domain/validacao";

// Fila de mutações que o operador fez offline. A lógica aqui é PURA e testável;
// quem persiste (MMKV) é injetado via OutboxStorage, então dá pra testar sem device.

export interface MutacaoDizimo {
  // gerado no device ANTES de enviar. Vira o client_mutation_id no banco:
  // é a chave que impede duplicata quando a fila reenvia.
  clientMutationId: string;
  payload: DizimoInput;
  criadoEm: number;
  tentativas: number;
}

export interface OutboxStorage {
  ler(): MutacaoDizimo[];
  gravar(fila: MutacaoDizimo[]): void;
}

export class Outbox {
  constructor(private storage: OutboxStorage) {}

  listar(): MutacaoDizimo[] {
    return this.storage.ler();
  }

  // Enfileira uma mutação. Se já existe uma com o mesmo id (usuário clicou 2x,
  // ou reentrou na tela), a gente ignora — a fila nunca guarda a mesma duas vezes.
  enfileirar(clientMutationId: string, payload: DizimoInput): void {
    const fila = this.storage.ler();
    if (fila.some((m) => m.clientMutationId === clientMutationId)) return;

    fila.push({ clientMutationId, payload, criadoEm: Date.now(), tentativas: 0 });
    this.storage.gravar(fila);
  }

  remover(clientMutationId: string): void {
    const fila = this.storage.ler().filter((m) => m.clientMutationId !== clientMutationId);
    this.storage.gravar(fila);
  }

  // Envio deu erro de rede: marca a tentativa e mantém na fila pra tentar depois.
  marcarFalha(clientMutationId: string): void {
    const fila = this.storage.ler().map((m) =>
      m.clientMutationId === clientMutationId ? { ...m, tentativas: m.tentativas + 1 } : m,
    );
    this.storage.gravar(fila);
  }

  get vazia(): boolean {
    return this.storage.ler().length === 0;
  }
}

// Resultado de um envio, pra quem chama decidir se remove da fila ou tenta de novo.
export type ResultadoEnvio =
  | { ok: true }
  // conflito = o banco já tem essa mutação (unique client_mutation_id):
  // significa que JÁ entrou antes, então é seguro tirar da fila.
  | { ok: false; jaAplicada: boolean };

// Drena a fila em ordem. `enviar` faz o upsert no Supabase e diz o que rolou.
export async function sincronizar(
  outbox: Outbox,
  enviar: (m: MutacaoDizimo) => Promise<ResultadoEnvio>,
): Promise<{ enviadas: number; pendentes: number }> {
  let enviadas = 0;

  for (const mutacao of outbox.listar()) {
    const r = await enviar(mutacao);
    if (r.ok || r.jaAplicada) {
      outbox.remover(mutacao.clientMutationId);
      enviadas++;
    } else {
      // falhou de verdade (rede): para aqui pra preservar a ordem e tentar tudo depois
      outbox.marcarFalha(mutacao.clientMutationId);
      break;
    }
  }

  return { enviadas, pendentes: outbox.listar().length };
}
