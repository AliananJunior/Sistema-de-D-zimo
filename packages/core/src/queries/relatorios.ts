import type { SupabaseClient } from "@supabase/supabase-js";
import type { Comunidade, RelatorioComunidade } from "../types/database";

export async function listarComunidades(sb: SupabaseClient): Promise<Comunidade[]> {
  const { data, error } = await sb.from("comunidades").select("*").order("nome");
  if (error) throw error;
  return (data ?? []) as Comunidade[];
}

export async function relatorioComunidade(
  sb: SupabaseClient,
  comunidadeId: string,
  ano: number,
  mesInicio = 1,
  mesFim = 12,
): Promise<RelatorioComunidade> {
  const { data, error } = await sb.rpc("fn_relatorio_comunidade", {
    p_comunidade_id: comunidadeId,
    p_ano: ano,
    p_mes_inicio: mesInicio,
    p_mes_fim: mesFim,
  });
  if (error) throw error;
  // o RPC devolve uma linha só
  const linha = (data as RelatorioComunidade[] | null)?.[0];
  return linha ?? { total_centavos: 0, qtd_dizimistas: 0, qtd_lancamentos: 0 };
}
