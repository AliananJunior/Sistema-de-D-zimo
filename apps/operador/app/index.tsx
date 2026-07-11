import { cores } from "@dizimo/core";
import { Redirect } from "expo-router";
import { ActivityIndicator, View } from "react-native";
import { useAuth } from "../src/auth/AuthContext";

// Porta de entrada: decide pra onde vai conforme sessão e status do perfil.
export default function Entrada() {
  const { session, perfil, carregando } = useAuth();

  if (carregando) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: cores.azul[900] }}>
        <ActivityIndicator color={cores.ouro[300]} size="large" />
      </View>
    );
  }

  if (!session) return <Redirect href="/login" />;
  // operador ainda não aprovado não passa daqui — cai numa tela avisando
  if (perfil && perfil.status !== "ativo") return <Redirect href="/pendente" />;
  return <Redirect href="/paroquianos" />;
}
