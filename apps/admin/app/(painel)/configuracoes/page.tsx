import { lerConfig } from "@/lib/config-local";
import { FormularioConfiguracoes } from "./FormularioConfiguracoes";

export default function ConfiguracoesPage() {
  const atual = lerConfig();
  return (
    <>
      <h1>Configurações</h1>
      <p style={{ color: "var(--texto-fraco)", marginTop: -8, maxWidth: 620 }}>
        Conexão com o Supabase. Grava no <code>.env</code> local, que é ignorado pelo
        git — nenhum valor vai pro código nem pro repositório. Aqui só entram chaves
        <strong> públicas</strong> (URL e anon key); a service key nunca.
      </p>
      <FormularioConfiguracoes inicial={atual} />
    </>
  );
}
