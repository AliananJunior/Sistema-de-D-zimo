// Dinheiro anda em centavos (int) o tempo todo. Só vira string de R$ na borda da UI,
// e só vira centavos de novo aqui — nunca no meio do caminho.

const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export function centavosParaReais(centavos: number): string {
  return brl.format(centavos / 100);
}

// Aceita o que o operador digita: "50", "50,00", "1.250,90", "R$ 30".
// Devolve centavos ou null se não dá pra ler um número.
export function reaisParaCentavos(entrada: string): number | null {
  const limpo = entrada.replace(/[R$\s]/g, "").trim();
  if (!limpo) return null;

  // formato pt-br: ponto é milhar, vírgula é decimal. Tira o ponto, troca vírgula por ponto.
  const normalizado = limpo.replace(/\./g, "").replace(",", ".");
  const valor = Number(normalizado);
  if (!Number.isFinite(valor) || valor < 0) return null;

  // arredonda pra fechar em centavo — evita 0.1+0.2 mordendo um centavo
  return Math.round(valor * 100);
}
