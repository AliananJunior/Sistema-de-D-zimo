import { MMKV } from "react-native-mmkv";

// MMKV é o armazenamento local do app: rápido, síncrono, aguenta o cache e a outbox.
export const kv = new MMKV({ id: "dizimo" });

// Adaptador pro Supabase Auth (ele espera get/set/remove).
export const armazenamentoAuth = {
  getItem: (chave: string) => kv.getString(chave) ?? null,
  setItem: (chave: string, valor: string) => kv.set(chave, valor),
  removeItem: (chave: string) => kv.delete(chave),
};

// Persister do TanStack Query — o cache de leitura sobrevive a fechar o app,
// que é o ponto do offline: abriu sem sinal, ainda vê a lista da última vez.
export const persistenciaQuery = {
  getItem: (chave: string) => kv.getString(chave) ?? null,
  setItem: (chave: string, valor: string) => kv.set(chave, valor),
  removeItem: (chave: string) => kv.delete(chave),
};
