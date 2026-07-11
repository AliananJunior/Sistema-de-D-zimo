import { QueryClient } from "@tanstack/react-query";
import { createSyncStoragePersister } from "@tanstack/query-sync-storage-persister";
import { persistenciaQuery } from "./armazenamento";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // offline-first: enquanto tá fresco, serve do cache sem bater na rede.
      staleTime: 1000 * 60 * 5,
      gcTime: 1000 * 60 * 60 * 24, // segura no cache por 1 dia pra sobreviver a fechar o app
      retry: 2,
      // sem sinal a query não fica girando "loading" à toa; usa o que tem em cache
      networkMode: "offlineFirst",
    },
    mutations: {
      networkMode: "offlineFirst",
    },
  },
});

export const persister = createSyncStoragePersister({ storage: persistenciaQuery });
