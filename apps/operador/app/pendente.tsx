import { cores, fontes } from "@dizimo/core";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useAuth } from "../src/auth/AuthContext";

// Operador logou mas o admin ainda não liberou. Sem isso ele veria lista vazia
// sem entender por quê.
export default function Pendente() {
  const { sair } = useAuth();
  return (
    <View style={estilo.tela}>
      <Text style={estilo.titulo}>Cadastro em análise</Text>
      <Text style={estilo.texto}>
        Teu acesso foi criado e tá esperando a liberação de um administrador da paróquia.
        Assim que aprovarem, é só entrar de novo.
      </Text>
      <Pressable style={estilo.botao} onPress={sair}>
        <Text style={estilo.botaoTexto}>Sair</Text>
      </Pressable>
    </View>
  );
}

const estilo = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.neve, alignItems: "center", justifyContent: "center", padding: 32, gap: 14 },
  titulo: { fontFamily: fontes.titulo, fontSize: 26, color: cores.azul[900] },
  texto: { color: cores.textoFraco, textAlign: "center", fontSize: 15, lineHeight: 22 },
  botao: { marginTop: 10, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 10, borderWidth: 1, borderColor: cores.borda },
  botaoTexto: { color: cores.azul[700], fontWeight: "600" },
});
