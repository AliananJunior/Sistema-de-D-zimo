import type { Comunidade } from "@dizimo/core";
import { criarClienteServidor } from "@/lib/supabase/server";
import { ListaParoquianos } from "./ListaParoquianos";

export default async function ParoquianosPage() {
  const supabase = criarClienteServidor();
  const { data } = await supabase.from("comunidades").select("*").order("nome");
  const comunidades = (data ?? []) as Comunidade[];

  return (
    <>
      <h1>Paroquianos</h1>
      {comunidades.length === 0 ? (
        <p style={{ color: "var(--texto-fraco)" }}>Cadastre uma comunidade antes.</p>
      ) : (
        <ListaParoquianos comunidades={comunidades} />
      )}
    </>
  );
}
