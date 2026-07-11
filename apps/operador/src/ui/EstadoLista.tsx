import { cores } from "@dizimo/core";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";

// Concentra os três estados que TODA lista/tela de dados tem que tratar.
// Assim nenhuma tela "esquece" de mostrar vazio ou erro — é só plugar aqui.
interface Props {
  carregando: boolean;
  erro: unknown;
  vazio: boolean;
  aoTentarDeNovo: () => void;
  mensagemVazio?: string;
  children: React.ReactNode;
}

export function EstadoLista({ carregando, erro, vazio, aoTentarDeNovo, mensagemVazio, children }: Props) {
  if (carregando) {
    return (
      <View style={estilo.centro}>
        <ActivityIndicator color={cores.azul[500]} size="large" />
      </View>
    );
  }

  if (erro) {
    return (
      <View style={estilo.centro}>
        <Text style={estilo.titulo}>Deu ruim ao carregar</Text>
        <Text style={estilo.sub}>Sem conexão ou o servidor não respondeu.</Text>
        <Pressable style={estilo.botao} onPress={aoTentarDeNovo}>
          <Text style={estilo.botaoTexto}>Tentar de novo</Text>
        </Pressable>
      </View>
    );
  }

  if (vazio) {
    return (
      <View style={estilo.centro}>
        <Text style={estilo.sub}>{mensagemVazio ?? "Nada aqui ainda"}</Text>
      </View>
    );
  }

  return <>{children}</>;
}

const estilo = StyleSheet.create({
  centro: { flex: 1, alignItems: "center", justifyContent: "center", padding: 32, gap: 8 },
  titulo: { fontSize: 18, fontWeight: "600", color: cores.texto },
  sub: { fontSize: 15, color: cores.textoFraco, textAlign: "center" },
  botao: {
    marginTop: 12,
    backgroundColor: cores.azul[500],
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },
  botaoTexto: { color: cores.branco, fontWeight: "600" },
});
