import type { SupabaseClient } from "@supabase/supabase-js";
import type { CelulaGrade, Dizimo } from "../types/database";
import type { DizimoInput } from "../domain/validacao";

// Grade ano×mês: o RPC já soma por mês respeitando a RLS.
export async function buscarGrade(
  sb: SupabaseClient,
  paroquianoId: string,
  ano: number,
): Promise<CelulaGrade[]> {
  const { data, error } = await sb.rpc("fn_grade_paroquiano", {
    p_paroquiano_id: paroquianoId,
    p_ano: ano,
  });
  if (error) throw error;
  return (data ?? []) as CelulaGrade[];
}

// Contribuições de um mês (o que abre quando clica na célula).
export async function listarLancamentosMes(
  sb: SupabaseClient,
  paroquianoId: string,
  ano: number,
  mes: number,
): Promise<Dizimo[]> {
  const { data, error } = await sb
    .from("dizimos")
    .select("*")
    .eq("paroquiano_id", paroquianoId)
    .eq("ano", ano)
    .eq("mes", mes)
    .order("criado_em", { ascending: false });
  if (error) throw error;
  return (data ?? []) as Dizimo[];
}

// Registra uma contribuição. O clientMutationId vem de fora (device) pra dar
// idempotência: se esse mesmo lançamento já entrou, o upsert não duplica.
export async function registrarDizimo(
  sb: SupabaseClient,
  input: DizimoInput,
  clientMutationId: string,
): Promise<Dizimo> {
  const { data, error } = await sb
    .from("dizimos")
    .upsert(
      { ...input, client_mutation_id: clientMutationId },
      { onConflict: "client_mutation_id", ignoreDuplicates: false },
    )
    .select("*")
    .single();
  if (error) throw error;
  return data as Dizimo;
}

export async function removerDizimo(sb: SupabaseClient, id: string): Promise<void> {
  const { error } = await sb.from("dizimos").delete().eq("id", id);
  if (error) throw error;
}
