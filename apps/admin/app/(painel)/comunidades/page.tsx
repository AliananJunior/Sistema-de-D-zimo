import type { Comunidade } from "@dizimo/core";
import { criarClienteServidor } from "@/lib/supabase/server";
import { GerenciadorComunidades } from "./GerenciadorComunidades";

export default async function ComunidadesPage() {
  const supabase = criarClienteServidor();
  const { data } = await supabase.from("comunidades").select("*").order("nome");
  return (
    <>
      <h1>Comunidades</h1>
      <GerenciadorComunidades inicial={(data ?? []) as Comunidade[]} />
    </>
  );
}
