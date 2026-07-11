import type { Comunidade, Perfil } from "@dizimo/core";
import type { Session } from "@supabase/supabase-js";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { supabase } from "../lib/supabase";

interface EstadoAuth {
  session: Session | null;
  perfil: Perfil | null;
  comunidades: Comunidade[];
  carregando: boolean;
  entrar: (email: string, senha: string) => Promise<void>;
  sair: () => Promise<void>;
}

const Ctx = createContext<EstadoAuth | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [perfil, setPerfil] = useState<Perfil | null>(null);
  const [comunidades, setComunidades] = useState<Comunidade[]>([]);
  const [carregando, setCarregando] = useState(true);

  // Depois de logar, puxa perfil + comunidades. A RLS já devolve só as do operador,
  // então um select simples em comunidades basta.
  async function carregarContexto() {
    const { data: p } = await supabase.from("perfis").select("*").maybeSingle();
    setPerfil((p as Perfil) ?? null);
    const { data: c } = await supabase.from("comunidades").select("*").order("nome");
    setComunidades((c as Comunidade[]) ?? []);
  }

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      setSession(data.session);
      if (data.session) await carregarContexto();
      setCarregando(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange(async (_evt, s) => {
      setSession(s);
      if (s) await carregarContexto();
      else {
        setPerfil(null);
        setComunidades([]);
      }
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  async function entrar(email: string, senha: string) {
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: senha });
    if (error) throw error;
  }

  async function sair() {
    await supabase.auth.signOut();
  }

  return (
    <Ctx.Provider value={{ session, perfil, comunidades, carregando, entrar, sair }}>
      {children}
    </Ctx.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useAuth fora do AuthProvider");
  return ctx;
}
