import type { SupabaseClient } from "@supabase/supabase-js";
import type { Paroquiano } from "../types/database";
import type { ParoquianoInput } from "../domain/validacao";

const POR_PAGINA = 30;

export interface PaginaParoquianos {
  itens: Paroquiano[];
  proximaPagina: number | null;
}

// Lista paginada + busca por nome. Arquivados ficam de fora por padrão —
// a RLS já limita à comunidade do operador, então nem precisa filtrar comunidade aqui.
export async function listarParoquianos(
  sb: SupabaseClient,
  comunidadeId: string,
  busca: string,
  pagina = 0,
): Promise<PaginaParoquianos> {
  const de = pagina * POR_PAGINA;
  let q = sb
    .from("paroquianos")
    .select("*")
    .eq("comunidade_id", comunidadeId)
    .is("arquivado_em", null)
    .order("nome", { ascending: true })
    .range(de, de + POR_PAGINA - 1);

  if (busca.trim()) q = q.ilike("nome", `%${busca.trim()}%`);

  const { data, error } = await q;
  if (error) throw error;

  const itens = (data ?? []) as Paroquiano[];
  // veio página cheia? provavelmente tem mais — deixa o infinite query pedir a próxima
  return { itens, proximaPagina: itens.length === POR_PAGINA ? pagina + 1 : null };
}

export async function criarParoquiano(
  sb: SupabaseClient,
  input: ParoquianoInput,
): Promise<Paroquiano> {
  const { data, error } = await sb
    .from("paroquianos")
    .insert({
      nome: input.nome,
      comunidade_id: input.comunidade_id,
      telefone: input.telefone || null,
      observacao: input.observacao || null,
    })
    .select("*")
    .single();
  if (error) throw error;
  return data as Paroquiano;
}

export async function editarParoquiano(
  sb: SupabaseClient,
  id: string,
  input: Partial<ParoquianoInput>,
): Promise<Paroquiano> {
  const { data, error } = await sb
    .from("paroquianos")
    .update({
      ...(input.nome !== undefined ? { nome: input.nome } : {}),
      ...(input.telefone !== undefined ? { telefone: input.telefone || null } : {}),
      ...(input.observacao !== undefined ? { observacao: input.observacao || null } : {}),
    })
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw error;
  return data as Paroquiano;
}

// Soft delete: marca arquivado_em em vez de apagar. Histórico de dízimo fica intacto.
export async function arquivarParoquiano(sb: SupabaseClient, id: string): Promise<void> {
  const { error } = await sb
    .from("paroquianos")
    .update({ arquivado_em: new Date().toISOString() })
    .eq("id", id);
  if (error) throw error;
}
