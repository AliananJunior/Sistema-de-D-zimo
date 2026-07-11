import {
  buscarGrade,
  centavosParaReais,
  chaves,
  cores,
  fontes,
  MESES_ABREV,
  montarGradeAno,
  reaisParaCentavos,
  totalAnoCentavos,
  type MesGrade,
} from "@dizimo/core";
import { useQuery } from "@tanstack/react-query";
import { router, useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLancarDizimo } from "../../src/offline/useLancarDizimo";
import { supabase } from "../../src/lib/supabase";
import { BannerSync } from "../../src/ui/BannerSync";
import { EstadoLista } from "../../src/ui/EstadoLista";
import { useToast } from "../../src/ui/Toast";

const ANO_ATUAL = new Date().getFullYear();

export default function GradeParoquiano() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const paroquianoId = id!;
  const [ano, setAno] = useState(ANO_ATUAL);
  const [mesAberto, setMesAberto] = useState<number | null>(null);

  const q = useQuery({
    queryKey: chaves.grade(paroquianoId, ano),
    queryFn: () => buscarGrade(supabase, paroquianoId, ano),
  });

  const grade = useMemo(() => montarGradeAno(q.data ?? []), [q.data]);

  return (
    <SafeAreaView style={estilo.tela} edges={["top"]}>
      <BannerSync />

      <View style={estilo.cabecalho}>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <Text style={estilo.voltar}>‹ Voltar</Text>
        </Pressable>
      </View>

      {/* navega entre anos — espelha o hábito de folhear a fichinha física */}
      <View style={estilo.anoLinha}>
        <Pressable onPress={() => setAno((a) => a - 1)} hitSlop={16}>
          <Text style={estilo.anoSeta}>‹</Text>
        </Pressable>
        <Text style={estilo.ano}>{ano}</Text>
        <Pressable onPress={() => setAno((a) => a + 1)} hitSlop={16} disabled={ano >= ANO_ATUAL + 1}>
          <Text style={[estilo.anoSeta, ano >= ANO_ATUAL + 1 && estilo.setaOff]}>›</Text>
        </Pressable>
      </View>

      <EstadoLista
        carregando={q.isLoading}
        erro={q.isError ? q.error : null}
        vazio={false}
        aoTentarDeNovo={q.refetch}
      >
        <View style={estilo.grade}>
          {grade.map((m) => (
            <CelulaMes key={m.mes} mes={m} onPress={() => setMesAberto(m.mes)} />
          ))}
        </View>

        <View style={estilo.totalCaixa}>
          <Text style={estilo.totalLabel}>Total {ano}</Text>
          <Text style={estilo.totalValor}>{centavosParaReais(totalAnoCentavos(grade))}</Text>
        </View>
      </EstadoLista>

      {mesAberto !== null && (
        <ModalLancamento
          paroquianoId={paroquianoId}
          ano={ano}
          mes={mesAberto}
          aoFechar={() => setMesAberto(null)}
        />
      )}
    </SafeAreaView>
  );
}

// Célula clicável: mês + soma. Verde suave quando tem lançamento, pra bater o olho.
function CelulaMes({ mes, onPress }: { mes: MesGrade; onPress: () => void }) {
  return (
    <Pressable
      style={[estilo.celula, mes.temLancamento ? estilo.celulaPaga : estilo.celulaVazia]}
      onPress={onPress}
    >
      <Text style={estilo.celulaMes}>{MESES_ABREV[mes.mes - 1]}</Text>
      <Text style={[estilo.celulaValor, !mes.temLancamento && estilo.celulaValorVazio]}>
        {mes.temLancamento ? centavosParaReais(mes.totalCentavos) : "—"}
      </Text>
      {mes.qtdLancamentos > 1 && <Text style={estilo.celulaQtd}>{mes.qtdLancamentos} lanç.</Text>}
    </Pressable>
  );
}

function ModalLancamento({
  paroquianoId,
  ano,
  mes,
  aoFechar,
}: {
  paroquianoId: string;
  ano: number;
  mes: number;
  aoFechar: () => void;
}) {
  const lancar = useLancarDizimo(paroquianoId, ano);
  const toast = useToast();
  const [valor, setValor] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function confirmar() {
    if (enviando) return;
    const centavos = reaisParaCentavos(valor);
    if (!centavos || centavos <= 0) {
      setErro("Informe um valor válido");
      return;
    }
    setErro(null);
    setEnviando(true);
    try {
      await lancar(mes, centavos);
      toast(`Dízimo de ${MESES_ABREV[mes - 1]} lançado`);
      aoFechar();
    } catch {
      toast("Não deu pra lançar", "erro");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <Modal transparent animationType="slide" onRequestClose={aoFechar}>
      <Pressable style={estilo.backdrop} onPress={aoFechar} />
      <View style={estilo.folha}>
        <Text style={estilo.folhaTitulo}>
          {MESES_ABREV[mes - 1]} / {ano}
        </Text>
        <Text style={estilo.folhaLabel}>Valor da contribuição</Text>
        <TextInput
          style={[estilo.folhaInput, !!erro && estilo.folhaInputErro]}
          value={valor}
          onChangeText={setValor}
          keyboardType="decimal-pad"
          placeholder="R$ 0,00"
          placeholderTextColor={cores.textoFraco}
          autoFocus
        />
        {erro && <Text style={estilo.folhaErro}>{erro}</Text>}

        <Pressable style={[estilo.folhaBotao, enviando && estilo.botaoOff]} onPress={confirmar} disabled={enviando}>
          {enviando ? <ActivityIndicator color={cores.branco} /> : <Text style={estilo.folhaBotaoTexto}>Lançar</Text>}
        </Pressable>
        <Pressable onPress={aoFechar} style={estilo.folhaCancelar}>
          <Text style={estilo.folhaCancelarTexto}>Fechar</Text>
        </Pressable>
      </View>
    </Modal>
  );
}

const estilo = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.neve },
  cabecalho: { paddingHorizontal: 16, paddingTop: 8 },
  voltar: { color: cores.azul[500], fontSize: 16, fontWeight: "600" },
  anoLinha: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 28, paddingVertical: 12 },
  ano: { fontFamily: fontes.titulo, fontSize: 30, color: cores.azul[900] },
  anoSeta: { fontSize: 34, color: cores.azul[500] },
  setaOff: { color: cores.borda },
  grade: { flexDirection: "row", flexWrap: "wrap", paddingHorizontal: 12, gap: 8, justifyContent: "center" },
  celula: {
    width: "30%",
    aspectRatio: 1,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    padding: 6,
    borderWidth: 1,
  },
  celulaVazia: { backgroundColor: cores.branco, borderColor: cores.borda },
  celulaPaga: { backgroundColor: "#E7F3EC", borderColor: cores.sucesso },
  celulaMes: { fontWeight: "700", color: cores.azul[900], fontSize: 15 },
  celulaValor: { color: cores.sucesso, fontWeight: "700", marginTop: 4, fontSize: 13, textAlign: "center" },
  celulaValorVazio: { color: cores.textoFraco },
  celulaQtd: { color: cores.textoFraco, fontSize: 11, marginTop: 2 },
  totalCaixa: {
    margin: 16,
    marginTop: 24,
    padding: 18,
    borderRadius: 16,
    backgroundColor: cores.azul[900],
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  totalLabel: { color: cores.azul[100], fontWeight: "600" },
  totalValor: { color: cores.ouro[300], fontSize: 22, fontWeight: "700", fontFamily: fontes.titulo },
  backdrop: { flex: 1, backgroundColor: "rgba(11,30,63,0.4)" },
  folha: {
    backgroundColor: cores.neve,
    padding: 24,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    gap: 12,
  },
  folhaTitulo: { fontFamily: fontes.titulo, fontSize: 24, color: cores.azul[900] },
  folhaLabel: { fontWeight: "600", color: cores.texto },
  folhaInput: {
    backgroundColor: cores.branco,
    borderRadius: 12,
    padding: 16,
    fontSize: 22,
    borderWidth: 1,
    borderColor: cores.borda,
    color: cores.texto,
  },
  folhaInputErro: { borderColor: cores.erro },
  folhaErro: { color: cores.erro },
  folhaBotao: { backgroundColor: cores.azul[700], padding: 16, borderRadius: 12, alignItems: "center" },
  botaoOff: { opacity: 0.6 },
  folhaBotaoTexto: { color: cores.branco, fontWeight: "700", fontSize: 16 },
  folhaCancelar: { alignItems: "center", padding: 8 },
  folhaCancelarTexto: { color: cores.textoFraco },
});
