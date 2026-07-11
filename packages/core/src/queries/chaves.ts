// Query keys num lugar só — invalidar cache fica previsível e sem string solta espalhada.
export const chaves = {
  comunidades: ["comunidades"] as const,

  paroquianos: (comunidadeId: string, busca?: string) =>
    ["paroquianos", comunidadeId, busca ?? ""] as const,

  paroquiano: (id: string) => ["paroquiano", id] as const,

  grade: (paroquianoId: string, ano: number) =>
    ["grade", paroquianoId, ano] as const,

  lancamentosMes: (paroquianoId: string, ano: number, mes: number) =>
    ["lancamentos", paroquianoId, ano, mes] as const,

  relatorioComunidade: (comunidadeId: string, ano: number) =>
    ["relatorio", comunidadeId, ano] as const,

  operadores: ["operadores"] as const,
};
