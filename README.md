# Sistema de Dízimo

Gestão de dízimo de paróquia, pra aposentar a ficha de papel. Monorepo com:

- **`apps/operador`** — app mobile (Expo + RN + TS) pro operador: cadastro de
  paroquianos, a **grade ano×mês** clicável e lançamento **offline** com sync.
- **`apps/admin`** — painel web (Next.js) pro administrador: comunidades,
  paroquianos, **aprovação de operadores** e relatórios.
- **`packages/core`** — tipos, cliente Supabase, regras de negócio puras
  (dinheiro, grade, outbox) e queries, compartilhado entre os dois apps.
- **`supabase/`** — migrations SQL (schema, RLS, funções) e a Edge Function.

## Decisões que valem conhecer

- **Dinheiro em centavos (int)** o tempo todo; formata pra R$ só na borda da UI.
- **Dízimo = lançamentos individuais.** Cada contribuição é uma linha; a célula
  da grade mostra a **soma** do mês. Não tem "um valor por mês".
- **Idempotência offline** pelo `client_mutation_id` (uuid gerado no device).
  A outbox reenvia sem medo: o `unique` no banco derruba duplicata, mas duas
  contribuições legítimas coexistem.
- **Operador N:N comunidades** (`operador_comunidade`). `fn_minhas_comunidades()`
  devolve o conjunto que ele alcança.
- **Aprovação de operador**: nasce `status='pendente'`, admin promove pra `ativo`.
  Pendente/suspenso não escreve nada — a RLS barra.
- **A service key NUNCA vai pro app.** Criar usuário roda na Edge Function
  `provisionar-operador`, no servidor.

---

## Rodar do zero numa máquina limpa

### 1. Pré-requisitos

- **Node 20+** e **pnpm 9** (`npm i -g pnpm@9`).
- Pra mexer no **banco**: [Supabase CLI](https://supabase.com/docs/guides/cli)
  (`npm i -g supabase`). Se for rodar o banco **local**, precisa de **Docker**.
- Pra rodar o **app do operador** de verdade: Android SDK (ou Xcode no Mac).
  O operador usa MMKV, que é módulo **nativo** — não roda no Expo Go.

### 2. Instalar

```bash
pnpm install
```

### 3. Configurar as chaves (jeito interativo, sem editar arquivo na mão)

```bash
pnpm configurar
```

Ele **pergunta** a URL e a anon key do teu projeto Supabase (pega em
*Project Settings → API*) e **escreve os `.env`** dos dois apps sozinho. Se tu
quiser, no fim ele ainda conecta o banco e aplica migrations + deploy da função
(aí pede o access token e a senha do banco).

> Prefere na unha? Copia `apps/admin/.env.example` → `apps/admin/.env` e
> `apps/operador/.env.example` → `apps/operador/.env` e preenche.

### 4. Backend — escolhe um caminho

**a) Supabase hospedado (recomendado, funciona sem Docker):**

Cria um projeto em [supabase.com](https://supabase.com), pega URL + anon key pro
passo 3. Depois aplica o schema:

```bash
export SUPABASE_ACCESS_TOKEN=sbp_...       # PowerShell: $env:SUPABASE_ACCESS_TOKEN="sbp_..."
supabase link --project-ref SEU-PROJECT-REF
supabase db push                            # aplica as migrations
supabase functions deploy provisionar-operador
```

O **primeiro admin** é ovo-galinha (signup é off, e provisionar operador exige um
admin logado). No hospedado o `seed.sql` não roda, então cria o admin zero na mão:
*Authentication → Add user* no dashboard e, no SQL editor:

```sql
insert into public.perfis (user_id, nome, papel, status)
values ('<uuid-do-usuario-que-criaste>', 'Administrador', 'admin', 'ativo');
```

**b) Supabase local (precisa de Docker):**

```bash
supabase start        # sobe Postgres + Auth + etc. no Docker
supabase db reset     # aplica migrations E roda o seed.sql
```

O seed já cria um admin de teste (`admin@paroquia.local` / `admin12345`) e duas
comunidades. Pega a URL local e a anon key que o `supabase start` imprime e joga
no `pnpm configurar` (ou nos `.env`).

### 5. Subir o painel admin

```bash
pnpm --filter @dizimo/admin dev
```

Abre **http://localhost:3001**. Teste de fumaça rápido: `GET /` responde **307**
redirecionando pra `/login`, e `/login` renderiza o formulário. Loga com o admin
que criaste no passo 4.

### 6. Rodar o app do operador

MMKV é nativo → precisa de **dev build**, não roda no Expo Go:

```bash
pnpm --filter @dizimo/operador exec expo run:android   # (ou run:ios)
pnpm --filter @dizimo/operador dev                      # nas próximas vezes
```

> No celular, `EXPO_PUBLIC_SUPABASE_URL` tem que ser **alcançável pelo device**.
> URL de Supabase hospedado resolve; `localhost` não funciona no aparelho.

### 7. Testes das regras puras

```bash
pnpm --filter @dizimo/core test    # vitest, regras de dinheiro/grade/outbox
```

Ou tudo de uma vez: `pnpm test`, `pnpm typecheck`.

---

## Segredos e dados pessoais

- **Nada de segredo hardcoded.** Todo valor sensível (URL, chaves, tokens) vem de
  **variável de ambiente**, lido de `.env`.
- O **`.env` é ignorado pelo git** (`.gitignore`) desde o primeiro commit. O que
  vai pro repositório é só o **`.env.example`** com as chaves em branco.
- Reconfigurar a qualquer momento, de dois jeitos:
  - **`pnpm configurar`** — a "janela de perguntas" no terminal, grava o `.env` sozinha.
  - **Painel → Configurações** — tela do admin (`/configuracoes`) pra editar URL +
    anon key; salva no mesmo `.env` local (pede reiniciar o servidor pra aplicar).
- A **anon key** e a **URL** *podem* ir pro app — são públicas por design e a
  segurança de verdade é a **RLS** no banco. Já a **service role key** e o
  **access token** (`sbp_...`) **nunca** entram no repo nem no app: vivem só no
  ambiente da Edge Function / no teu shell na hora do deploy.

> Se algum segredo real chegar a entrar num commit, considera ele **vazado**:
> rotaciona a chave no dashboard do Supabase. Apagar do arquivo não limpa o
> histórico do git.

---

## Estrutura

```
apps/
  admin/      Next.js (painel do administrador)
  operador/   Expo/RN (app do operador)
packages/
  core/       regras puras, tipos, queries, cliente Supabase
supabase/
  migrations/ schema, RLS, funções helper, trigger
  functions/  provisionar-operador (Edge Function, usa service key)
  seed.sql    admin + comunidades de exemplo (só no local)
scripts/
  configurar.mjs   setup interativo dos .env
```
