import { cores, fontes } from "@dizimo/core";
import { router } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useAuth } from "../src/auth/AuthContext";

export default function Login() {
  const { entrar } = useAuth();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function aoEntrar() {
    if (enviando) return; // trava clique duplo
    setErro(null);
    setEnviando(true);
    try {
      await entrar(email, senha);
      router.replace("/");
    } catch {
      // não vaza detalhe do Supabase pro usuário — mensagem humana
      setErro("E-mail ou senha incorretos.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={estilo.tela}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={estilo.miolo}>
        <Text style={estilo.marca}>Dízimo</Text>
        <Text style={estilo.sub}>Paróquia · acesso do operador</Text>

        <View style={estilo.campo}>
          <Text style={estilo.label}>E-mail</Text>
          <TextInput
            style={estilo.input}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            placeholder="voce@paroquia.org"
            placeholderTextColor={cores.textoFraco}
          />
        </View>

        <View style={estilo.campo}>
          <Text style={estilo.label}>Senha</Text>
          <TextInput
            style={estilo.input}
            value={senha}
            onChangeText={setSenha}
            secureTextEntry
            placeholder="••••••••"
            placeholderTextColor={cores.textoFraco}
          />
        </View>

        {erro && <Text style={estilo.erro}>{erro}</Text>}

        <Pressable
          style={[estilo.botao, enviando && estilo.botaoOff]}
          onPress={aoEntrar}
          disabled={enviando}
        >
          {enviando ? (
            <ActivityIndicator color={cores.branco} />
          ) : (
            <Text style={estilo.botaoTexto}>Entrar</Text>
          )}
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const estilo = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.azul[900], justifyContent: "center" },
  miolo: { padding: 28, gap: 14 },
  marca: { fontFamily: fontes.titulo, fontSize: 40, color: cores.ouro[300], textAlign: "center" },
  sub: { color: cores.azul[100], textAlign: "center", marginBottom: 18 },
  campo: { gap: 6 },
  label: { color: cores.azul[100], fontSize: 13, fontWeight: "600" },
  input: {
    backgroundColor: cores.branco,
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
    color: cores.texto,
  },
  erro: { color: cores.ouro[300], textAlign: "center" },
  botao: {
    backgroundColor: cores.ouro[500],
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 8,
  },
  botaoOff: { opacity: 0.6 },
  botaoTexto: { color: cores.azul[900], fontWeight: "700", fontSize: 16 },
});
