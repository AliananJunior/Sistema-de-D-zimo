import { describe, expect, it } from "vitest";
import { centavosParaReais, reaisParaCentavos } from "../dinheiro";
import { montarGradeAno, totalAnoCentavos } from "../grade";
import { Outbox, sincronizar, type MutacaoDizimo, type OutboxStorage } from "../../offline/outbox";

describe("dinheiro", () => {
  it("lê os formatos que o operador digita", () => {
    expect(reaisParaCentavos("50")).toBe(5000);
    expect(reaisParaCentavos("50,00")).toBe(5000);
    expect(reaisParaCentavos("1.250,90")).toBe(125090);
    expect(reaisParaCentavos("R$ 30")).toBe(3000);
  });

  it("recusa lixo", () => {
    expect(reaisParaCentavos("")).toBeNull();
    expect(reaisParaCentavos("abc")).toBeNull();
  });

  it("não morde centavo no arredondamento", () => {
    expect(reaisParaCentavos("0,10")! + reaisParaCentavos("0,20")!).toBe(30);
  });

  it("formata em BRL", () => {
    expect(centavosParaReais(125090)).toContain("1.250,90");
  });
});

describe("grade ano×mês", () => {
  it("completa os 12 meses mesmo com RPC devolvendo só alguns", () => {
    const grade = montarGradeAno([
      { mes: 3, total_centavos: 5000, qtd_lancamentos: 2 },
      { mes: 12, total_centavos: 10000, qtd_lancamentos: 1 },
    ]);
    expect(grade).toHaveLength(12);
    expect(grade[0]!.temLancamento).toBe(false);
    expect(grade[2]!.totalCentavos).toBe(5000);
    expect(totalAnoCentavos(grade)).toBe(15000);
  });
});

// storage fake em memória — a graça é testar a outbox sem MMKV nenhum
function storageMemoria(inicial: MutacaoDizimo[] = []): OutboxStorage {
  let fila = [...inicial];
  return {
    ler: () => fila,
    gravar: (f) => {
      fila = f;
    },
  };
}

describe("outbox offline", () => {
  const payload = { paroquiano_id: crypto.randomUUID(), ano: 2026, mes: 7, valor_centavos: 5000 };

  it("não enfileira a mesma mutação duas vezes (clique duplo)", () => {
    const outbox = new Outbox(storageMemoria());
    outbox.enfileirar("mut-1", payload);
    outbox.enfileirar("mut-1", payload);
    expect(outbox.listar()).toHaveLength(1);
  });

  it("some da fila quando o servidor diz que já tinha (idempotência)", async () => {
    const outbox = new Outbox(storageMemoria());
    outbox.enfileirar("mut-1", payload);
    const r = await sincronizar(outbox, async () => ({ ok: false, jaAplicada: true }));
    expect(r.enviadas).toBe(1);
    expect(outbox.vazia).toBe(true);
  });

  it("para na primeira falha de rede e mantém a fila pra tentar depois", async () => {
    const outbox = new Outbox(storageMemoria());
    outbox.enfileirar("mut-1", payload);
    outbox.enfileirar("mut-2", { ...payload, mes: 8 });
    const r = await sincronizar(outbox, async () => ({ ok: false, jaAplicada: false }));
    expect(r.enviadas).toBe(0);
    expect(r.pendentes).toBe(2);
  });
});
