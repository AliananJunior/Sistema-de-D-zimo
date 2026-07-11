import { z } from "zod";

// Validação de entrada — o mesmo schema roda no form (antes de salvar) e serve
// de checagem no core. O banco tem as constraints como última linha de defesa.

export const paroquianoSchema = z.object({
  nome: z.string().trim().min(2, "Nome muito curto").max(120),
  comunidade_id: z.string().uuid("Comunidade inválida"),
  telefone: z
    .string()
    .trim()
    .regex(/^[\d\s()+-]{8,20}$/, "Telefone inválido")
    .optional()
    .or(z.literal("")),
  observacao: z.string().trim().max(500).optional().or(z.literal("")),
});
export type ParoquianoInput = z.infer<typeof paroquianoSchema>;

const anoAtual = new Date().getFullYear();
export const dizimoSchema = z.object({
  paroquiano_id: z.string().uuid(),
  ano: z.number().int().min(2000).max(anoAtual + 1),
  mes: z.number().int().min(1).max(12),
  // valor sempre em centavos, sempre positivo (não existe dízimo de R$ 0)
  valor_centavos: z.number().int().positive("Informe um valor maior que zero"),
});
export type DizimoInput = z.infer<typeof dizimoSchema>;

export const provisionarOperadorSchema = z.object({
  nome: z.string().trim().min(2).max(120),
  email: z.string().trim().email("E-mail inválido"),
  senha: z.string().min(8, "Senha de no mínimo 8 caracteres"),
});
export type ProvisionarOperadorInput = z.infer<typeof provisionarOperadorSchema>;
