// Paleta "Sagrado Moderno" compartilhada. Branco/azul mariano/dourado.
// O admin usa a escala azul monocromática; o operador usa a paleta cheia.
export const cores = {
  branco: "#FFFFFF",
  neve: "#F6F8FC",
  // azul mariano — a cor âncora da identidade
  azul: {
    900: "#0B1E3F",
    700: "#16386E",
    500: "#25579E",
    300: "#6C8FC7",
    100: "#DCE6F5",
  },
  // dourado dos títulos e detalhes litúrgicos
  ouro: {
    500: "#C9A227",
    300: "#E3C766",
  },
  texto: "#1A2438",
  textoFraco: "#5B6786",
  borda: "#D9E1EE",
  erro: "#B23B3B",
  sucesso: "#2E7D5B",
} as const;

// Spectral nos títulos (serifada litúrgica), sans no corpo.
export const fontes = {
  titulo: "Spectral",
  corpo: "Inter",
} as const;
