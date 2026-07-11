import { chaves, cores, fontes, listarParoquianos, type Paroquiano } from "@dizimo/core";
import { useInfiniteQuery } from "@tanstack/react-query";
import { Link, router } from "expo-router";
import { useMemo, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../src/auth/AuthContext";
import { supabase } from "../src/lib/supabase";
import { BannerSync } from "../src/ui/BannerSync";
import { EstadoLista } from "../src/ui/EstadoLista";

export default function ListaParoquianos() {
  const { comunidades, sair } = useAuth();
  const [comunidadeId, setComunidadeId] = useState(comunidades[0]?.id ?? "");
  const [busca, setBusca] = useState("");

  const q = useInfiniteQuery({
    queryKey: chaves.paroquianos(comunidadeId, busca),
    enabled: !!comunidadeId,
    initialPageParam: 0,
    queryFn: ({ pageParam }) => listarParoquianos(supabase, comunidadeId, busca, pageParam),
    getNextPageParam: (ultima) => ultima.proximaPagina,
  });

  const itens = useMemo(() => q.data?.pages.flatMap((p) => p.itens) ?? [], [q.data]);

  return (
    <SafeAreaView style={estilo.tela} edges={["top"]}>
      <BannerSync />

      <View style={estilo.cabecalho}>
        <View>
          <Text style={estilo.titulo}>Paroquianos</Text>
          <Text style={estilo.sub}>{itens.length} na lista</Text>
        </View>
        <Pressable onPress={sair} hitSlop={12}>
          <Text style={estilo.sair}>Sair</Text>
        </Pressable>
      </View>

      {/* seletor de comunidade só aparece pra quem tem mais de uma */}
      {comunidades.length > 1 && (
        <FlatList
          horizontal
          data={comunidades}
          keyExtractor={(c) => c.id}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={estilo.chips}
          renderItem={({ item }) => {
            const ativo = item.id === comunidadeId;
            return (
              <Pressable
                style={[estilo.chip, ativo && estilo.chipAtivo]}
                onPress={() => setComunidadeId(item.id)}
              >
                <Text style={[estilo.chipTexto, ativo && estilo.chipTextoAtivo]}>{item.nome}</Text>
              </Pressable>
            );
          }}
        />
      )}

      <TextInput
        style={estilo.busca}
        value={busca}
        onChangeText={setBusca}
        placeholder="Buscar por nome…"
        placeholderTextColor={cores.textoFraco}
        autoCapitalize="none"
      />

      <EstadoLista
        carregando={q.isLoading}
        erro={q.isError ? q.error : null}
        vazio={itens.length === 0}
        aoTentarDeNovo={q.refetch}
        mensagemVazio={busca ? "Ninguém com esse nome" : "Nenhum paroquiano cadastrado ainda"}
      >
        <FlatList
          data={itens}
          keyExtractor={(p) => p.id}
          contentContainerStyle={{ paddingBottom: 100 }}
          onEndReachedThreshold={0.4}
          onEndReached={() => q.hasNextPage && q.fetchNextPage()}
          renderItem={({ item }) => <LinhaParoquiano paroquiano={item} />}
        />
      </EstadoLista>

      <Link href="/paroquiano/novo" asChild>
        <Pressable style={estilo.fab}>
          <Text style={estilo.fabTexto}>＋</Text>
        </Pressable>
      </Link>
    </SafeAreaView>
  );
}

function LinhaParoquiano({ paroquiano }: { paroquiano: Paroquiano }) {
  return (
    <Pressable style={estilo.linha} onPress={() => router.push(`/paroquiano/${paroquiano.id}`)}>
      <Text style={estilo.linhaNome}>{paroquiano.nome}</Text>
      {paroquiano.telefone && <Text style={estilo.linhaSub}>{paroquiano.telefone}</Text>}
    </Pressable>
  );
}

const estilo = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.neve },
  cabecalho: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  titulo: { fontFamily: fontes.titulo, fontSize: 28, color: cores.azul[900] },
  sub: { color: cores.textoFraco },
  sair: { color: cores.azul[500], fontWeight: "600" },
  chips: { paddingHorizontal: 16, gap: 8, paddingVertical: 10 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: cores.branco,
    borderWidth: 1,
    borderColor: cores.borda,
  },
  chipAtivo: { backgroundColor: cores.azul[700], borderColor: cores.azul[700] },
  chipTexto: { color: cores.texto, fontWeight: "600" },
  chipTextoAtivo: { color: cores.branco },
  busca: {
    marginHorizontal: 16,
    marginBottom: 8,
    backgroundColor: cores.branco,
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    borderWidth: 1,
    borderColor: cores.borda,
  },
  linha: {
    backgroundColor: cores.branco,
    marginHorizontal: 16,
    marginVertical: 4,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: cores.borda,
  },
  linhaNome: { fontSize: 17, color: cores.texto, fontWeight: "600" },
  linhaSub: { color: cores.textoFraco, marginTop: 2 },
  fab: {
    position: "absolute",
    right: 22,
    bottom: 30,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: cores.azul[700],
    alignItems: "center",
    justifyContent: "center",
    elevation: 4,
  },
  fabTexto: { color: cores.branco, fontSize: 30, lineHeight: 34 },
});
