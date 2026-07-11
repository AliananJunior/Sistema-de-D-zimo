// As EXPO_PUBLIC_* são inlinadas pelo Expo em build. Aqui só o tipo pro TS
// parar de reclamar de `process` — sem puxar @types/node (que colide com o RN).
declare const process: {
  env: {
    EXPO_PUBLIC_SUPABASE_URL?: string;
    EXPO_PUBLIC_SUPABASE_ANON_KEY?: string;
    [chave: string]: string | undefined;
  };
};
