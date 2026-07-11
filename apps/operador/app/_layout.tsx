import { Inter_400Regular, Inter_600SemiBold, Inter_700Bold } from "@expo-google-fonts/inter";
import { Spectral_600SemiBold, Spectral_700Bold } from "@expo-google-fonts/spectral";
import { useFonts } from "expo-font";
import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ActivityIndicator, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AuthProvider } from "../src/auth/AuthContext";
import { cores } from "@dizimo/core";
import { ligarDeteccaoDeRede } from "../src/lib/online";
import { persister, queryClient } from "../src/lib/query";
import { ToastProvider } from "../src/ui/Toast";

// liga a detecção de rede uma vez, no import do módulo
ligarDeteccaoDeRede();

export default function LayoutRaiz() {
  // registra as fontes com o nome que o theme.ts usa ("Spectral"/"Inter"),
  // senão os títulos serifados caem no system font e o visual some.
  const [fontesProntas] = useFonts({
    Spectral: Spectral_600SemiBold,
    Spectral_700Bold,
    Inter: Inter_400Regular,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  if (!fontesProntas) {
    return (
      <View style={{ flex: 1, backgroundColor: cores.azul[900], alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator color={cores.ouro[300]} size="large" />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <PersistQueryClientProvider client={queryClient} persistOptions={{ persister }}>
        <AuthProvider>
          <ToastProvider>
            <StatusBar style="light" />
            <Stack screenOptions={{ headerShown: false }} />
          </ToastProvider>
        </AuthProvider>
      </PersistQueryClientProvider>
    </SafeAreaProvider>
  );
}
