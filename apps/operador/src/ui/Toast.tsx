import { cores } from "@dizimo/core";
import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import { Animated, StyleSheet, Text } from "react-native";

type Tipo = "sucesso" | "erro";
interface Aviso {
  texto: string;
  tipo: Tipo;
}

const Ctx = createContext<(texto: string, tipo?: Tipo) => void>(() => {});

// Feedback de salvar/editar/apagar. Sem isso o operador fica no escuro se deu certo.
export function ToastProvider({ children }: { children: ReactNode }) {
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const opacidade = useRef(new Animated.Value(0)).current;

  const mostrar = useCallback(
    (texto: string, tipo: Tipo = "sucesso") => {
      setAviso({ texto, tipo });
      Animated.sequence([
        Animated.timing(opacidade, { toValue: 1, duration: 180, useNativeDriver: true }),
        Animated.delay(2200),
        Animated.timing(opacidade, { toValue: 0, duration: 220, useNativeDriver: true }),
      ]).start(() => setAviso(null));
    },
    [opacidade],
  );

  return (
    <Ctx.Provider value={mostrar}>
      {children}
      {aviso && (
        <Animated.View
          style={[
            estilo.toast,
            { opacity: opacidade, backgroundColor: aviso.tipo === "erro" ? cores.erro : cores.sucesso },
          ]}
          pointerEvents="none"
        >
          <Text style={estilo.texto}>{aviso.texto}</Text>
        </Animated.View>
      )}
    </Ctx.Provider>
  );
}

export const useToast = () => useContext(Ctx);

const estilo = StyleSheet.create({
  toast: {
    position: "absolute",
    bottom: 40,
    left: 20,
    right: 20,
    padding: 14,
    borderRadius: 12,
  },
  texto: { color: cores.branco, textAlign: "center", fontWeight: "600" },
});
