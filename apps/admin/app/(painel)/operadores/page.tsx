import type { Comunidade, Perfil } from "@dizimo/core";
import { criarClienteServidor } from "@/lib/supabase/server";
import { GerenciadorOperadores, type OperadorComVinculos } from "./GerenciadorOperadores";

export default async function OperadoresPage() {
  const supabase = criarClienteServidor();

  const [{ data: perfis }, { data: comunidades }, { data: vinculos }] = await Promise.all([
    supabase.from("perfis").select("*").eq("papel", "operador").order("criado_em", { ascending: false }),
    supabase.from("comunidades").select("*").order("nome"),
    supabase.from("operador_comunidade").select("perfil_id, comunidade_id"),
  ]);

  // junta cada operador com os ids das comunidades dele
  const porPerfil = new Map<string, string[]>();
  for (const v of (vinculos ?? []) as { perfil_id: string; comunidade_id: string }[]) {
    const lista = porPerfil.get(v.perfil_id) ?? [];
    lista.push(v.comunidade_id);
    porPerfil.set(v.perfil_id, lista);
  }

  const operadores: OperadorComVinculos[] = ((perfis ?? []) as Perfil[]).map((p) => ({
    ...p,
    comunidade_ids: porPerfil.get(p.id) ?? [],
  }));

  return (
    <>
      <h1>Operadores</h1>
      <GerenciadorOperadores operadores={operadores} comunidades={(comunidades ?? []) as Comunidade[]} />
    </>
  );
}
