// Ponto único de entrada do core — os apps importam tudo de "@dizimo/core".

export * from "./types/database";
export * from "./domain/dinheiro";
export * from "./domain/grade";
export * from "./domain/validacao";
export * from "./offline/outbox";
export * from "./supabase/client";
export * from "./queries/chaves";
export * from "./queries/paroquianos";
export * from "./queries/dizimos";
export * from "./queries/relatorios";
export * from "./theme";
