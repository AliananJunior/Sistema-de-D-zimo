// Tipos do banco. No projeto real isso é GERADO:
//   pnpm db:types   (supabase gen types typescript --local)
// Deixei uma versão enxuta à mão pra o core compilar e tipar as queries
// enquanto o Supabase local não tá de pé. Quando gerar, substitui este arquivo.

export type Papel = "operador" | "admin";
export type StatusPerfil = "pendente" | "ativo" | "suspenso";

export interface Comunidade {
  id: string;
  nome: string;
  criado_em: string;
}

export interface Perfil {
  id: string;
  user_id: string;
  nome: string;
  papel: Papel;
  status: StatusPerfil;
  criado_em: string;
}

export interface Paroquiano {
  id: string;
  comunidade_id: string;
  nome: string;
  telefone: string | null;
  observacao: string | null;
  arquivado_em: string | null;
  criado_em: string;
}

export interface Dizimo {
  id: string;
  paroquiano_id: string;
  ano: number;
  mes: number;
  valor_centavos: number;
  registrado_por: string | null;
  client_mutation_id: string;
  criado_em: string;
}

// retorno de fn_grade_paroquiano
export interface CelulaGrade {
  mes: number;
  total_centavos: number;
  qtd_lancamentos: number;
}

// retorno de fn_relatorio_comunidade
export interface RelatorioComunidade {
  total_centavos: number;
  qtd_dizimistas: number;
  qtd_lancamentos: number;
}
