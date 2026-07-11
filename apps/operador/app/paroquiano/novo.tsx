import { chaves, cores, criarParoquiano, paroquianoSchema, fontes } from "@dizimo/core";
import { useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../../src/auth/AuthContext";
import { supabase } from "../../src/lib/supabase";
import { useToast } from "../../src/ui/Toast";

export default function NovoParoquiano() {
  const { comunidades } = useAuth();
  const qc = useQueryClient();
  const toast = useToast();

  const [comunidadeId, setComunidadeId] = useState(comunidades[0]?.id ?? "");
  const [nome, setNome] = useState("");
  const [telefone, setTelefone] = useState("");
  const [observacao, setObservacao] = useState("");
  const [erros, setErros] = useState<Record<string, string>>({});
  const [salvando, setSalvando] = useState(false);

  async function salvar() {
    if (salvando) return; // clique duplo não manda dois

    // valida na entrada — o banco ainda tem as constraints como rede de segurança
    const parsed = paroquianoSchema.safeParse({ nome, comunidade_id: comunidadeId, telefone, observacao });
    if (!parsed.success) {
      const campo: Record<string, string> = {};
      for (const issue of parsed.error.issues) campo[String(issue.path[0])] = issue.message;
      setErros(campo);
      return;
    }

    setErros({});
    setSalvando(true);
    try {
      await criarParoquiano(supabase, parsed.data);
      qc.invalidateQueries({ queryKey: ["paroquianos", comunidadeId] });
      toast("Paroquiano cadastrado");
      router.back();
    } catch {
      toast("Não deu pra salvar. Tenta de novo.", "erro");
    } finally {
      setSalvando(false);
    }
  }

  return (
    <SafeAreaView style={estilo.tela}>
      <ScrollView contentContainerStyle={estilo.miolo}>
        <Text style={estilo.titulo}>Novo paroquiano</Text>

        {comunidades.length > 1 && (
          <Campo label="Comunidade">
            <View style={estilo.chips}>
              {comunidades.map((c) => {
                const ativo = c.id === comunidadeId;
                return (
                  <Pressable
                    key={c.id}
                    style={[estilo.chip, ativo && estilo.chipAtivo]}
                    onPress={() => setComunidadeId(c.id)}
                  >
                    <Text style={ativo ? estilo.chipTextoAtivo : estilo.chipTexto}>{c.nome}</Text>
                  </Pressable>
                );
              })}
            </View>
          </Campo>
        )}

        <Campo label="Nome" erro={erros.nome}>
          <TextInput
            style={[estilo.input, !!erros.nome && estilo.inputErro]}
            value={nome}
            onChangeText={setNome}
            placeholder="Nome completo"
            placeholderTextColor={cores.textoFraco}
          />
        </Campo>

        <Campo label="Telefone (opcional)" erro={erros.telefone}>
          <TextInput
            style={[estilo.input, !!erros.telefone && estilo.inputErro]}
            value={telefone}
            onChangeText={setTelefone}
            keyboardType="phone-pad"
            placeholder="(00) 00000-0000"
            placeholderTextColor={cores.textoFraco}
          />
        </Campo>

        <Campo label="Observação (opcional)">
          <TextInput
            style={[estilo.input, estilo.textarea]}
            value={observacao}
            onChangeText={setObservacao}
            multiline
            placeholder="Alguma anotação"
            placeholderTextColor={cores.textoFraco}
          />
        </Campo>

        <Pressable style={[estilo.botao, salvando && estilo.botaoOff]} onPress={salvar} disabled={salvando}>
          {salvando ? <ActivityIndicator color={cores.branco} /> : <Text style={estilo.botaoTexto}>Salvar</Text>}
        </Pressable>
        <Pressable onPress={() => router.back()} style={estilo.cancelar}>
          <Text style={estilo.cancelarTexto}>Cancelar</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

function Campo({ label, erro, children }: { label: string; erro?: string; children: React.ReactNode }) {
  return (
    <View style={estilo.campo}>
      <Text style={estilo.label}>{label}</Text>
      {children}
      {erro && <Text style={estilo.msgErro}>{erro}</Text>}
    </View>
  );
}

const estilo = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.neve },
  miolo: { padding: 20, gap: 16 },
  titulo: { fontFamily: fontes.titulo, fontSize: 26, color: cores.azul[900] },
  campo: { gap: 6 },
  label: { fontWeight: "600", color: cores.texto },
  input: {
    backgroundColor: cores.branco,
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
    borderWidth: 1,
    borderColor: cores.borda,
    color: cores.texto,
  },
  inputErro: { borderColor: cores.erro },
  textarea: { height: 90, textAlignVertical: "top" },
  msgErro: { color: cores.erro, fontSize: 13 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: cores.branco, borderWidth: 1, borderColor: cores.borda },
  chipAtivo: { backgroundColor: cores.azul[700], borderColor: cores.azul[700] },
  chipTexto: { color: cores.texto, fontWeight: "600" },
  chipTextoAtivo: { color: cores.branco, fontWeight: "600" },
  botao: { backgroundColor: cores.azul[700], padding: 16, borderRadius: 12, alignItems: "center", marginTop: 8 },
  botaoOff: { opacity: 0.6 },
  botaoTexto: { color: cores.branco, fontWeight: "700", fontSize: 16 },
  cancelar: { alignItems: "center", padding: 12 },
  cancelarTexto: { color: cores.textoFraco },
});
