import { cores } from "@dizimo/core";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { useSync } from "../offline/useSync";

// Faixa fina no topo avisando que tem lançamento esperando internet.
// Some quando a fila zera — operador vê que nada se perdeu.
export function BannerSync() {
  const { pendentes, sincronizando } = useSync();
  if (pendentes === 0) return null;

  return (
    <View style={estilo.banner}>
      {sincronizando && <ActivityIndicator size="small" color={cores.azul[900]} />}
      <Text style={estilo.texto}>
        {sincronizando ? "Sincronizando…" : `${pendentes} lançamento(s) aguardando internet`}
      </Text>
    </View>
  );
}

const estilo = StyleSheet.create({
  banner: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: cores.ouro[300],
    paddingVertical: 6,
  },
  texto: { color: cores.azul[900], fontWeight: "600", fontSize: 13 },
});
