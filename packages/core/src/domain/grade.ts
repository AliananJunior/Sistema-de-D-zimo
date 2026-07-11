import type { CelulaGrade } from "../types/database";

export const MESES_ABREV = [
  "Jan", "Fev", "Mar", "Abr", "Mai", "Jun",
  "Jul", "Ago", "Set", "Out", "Nov", "Dez",
] as const;

export interface MesGrade {
  mes: number; // 1..12
  totalCentavos: number;
  qtdLancamentos: number;
  temLancamento: boolean;
}

// O RPC só devolve os meses que têm algo. Aqui a gente completa os 12
// pra grade nunca ter buraco — mês vazio vira célula zerada e clicável.
export function montarGradeAno(celulas: CelulaGrade[]): MesGrade[] {
  const porMes = new Map(celulas.map((c) => [c.mes, c]));

  return Array.from({ length: 12 }, (_, i) => {
    const mes = i + 1;
    const c = porMes.get(mes);
    return {
      mes,
      totalCentavos: c?.total_centavos ?? 0,
      qtdLancamentos: c?.qtd_lancamentos ?? 0,
      temLancamento: (c?.qtd_lancamentos ?? 0) > 0,
    };
  });
}

export function totalAnoCentavos(grade: MesGrade[]): number {
  return grade.reduce((soma, m) => soma + m.totalCentavos, 0);
}
