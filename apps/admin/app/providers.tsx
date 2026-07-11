"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";

// QueryClient por sessão de browser. useState garante que não recria a cada render.
export function Providers({ children }: { children: React.ReactNode }) {
  const [qc] = useState(
    () => new QueryClient({ defaultOptions: { queries: { staleTime: 1000 * 30, retry: 1 } } }),
  );
  return <QueryClientProvider client={qc}>{children}</QueryClientProvider>;
}
