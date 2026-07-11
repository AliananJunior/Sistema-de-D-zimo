import NetInfo from "@react-native-community/netinfo";
import { onlineManager } from "@tanstack/react-query";

// Sem isso o TanStack acha que sempre tem internet no RN e o useSync nunca dispara.
// Aqui a gente conecta o estado real de rede do device ao onlineManager.
export function ligarDeteccaoDeRede() {
  onlineManager.setEventListener((setOnline) =>
    NetInfo.addEventListener((estado) => {
      setOnline(!!estado.isConnected);
    }),
  );
}
