-- Schema base do sistema de dízimo.
-- Tudo em pt-br pra bater com o domínio da paróquia.

create extension if not exists "pgcrypto"; -- gen_random_uuid()

-- ── comunidades ──────────────────────────────────────────────────────────────
create table comunidades (
  id        uuid primary key default gen_random_uuid(),
  nome      text not null,
  criado_em timestamptz not null default now(),
  -- nome de comunidade é único de fato dentro da paróquia; deixa o banco garantir
  constraint comunidades_nome_unico unique (nome)
);

-- ── perfis ───────────────────────────────────────────────────────────────────
-- 1 perfil por usuário do Auth. papel e status controlam o acesso via RLS.
create table perfis (
  id        uuid primary key default gen_random_uuid(),
  user_id   uuid not null references auth.users (id) on delete cascade,
  nome      text not null,
  papel     text not null check (papel in ('operador', 'admin')),
  -- operador nasce 'pendente' e só o admin promove pra 'ativo'.
  -- pendente/suspenso não escreve nada (a RLS barra).
  status    text not null default 'pendente'
            check (status in ('pendente', 'ativo', 'suspenso')),
  criado_em timestamptz not null default now(),
  constraint perfis_user_unico unique (user_id)
);

-- ── operador_comunidade (N:N) ────────────────────────────────────────────────
-- um operador pode cobrir mais de uma comunidade; admin não entra aqui
-- (admin enxerga tudo, não precisa vínculo).
create table operador_comunidade (
  perfil_id     uuid not null references perfis (id) on delete cascade,
  comunidade_id uuid not null references comunidades (id) on delete cascade,
  primary key (perfil_id, comunidade_id)
);

-- ── paroquianos ──────────────────────────────────────────────────────────────
create table paroquianos (
  id            uuid primary key default gen_random_uuid(),
  comunidade_id uuid not null references comunidades (id) on delete restrict,
  nome          text not null,
  telefone      text,
  observacao    text,
  -- soft delete: paroquiano some da lista mas o histórico de dízimo continua de pé.
  -- nunca dá delete físico aqui.
  arquivado_em  timestamptz,
  criado_em     timestamptz not null default now()
);

-- busca por nome dentro da comunidade é o caminho quente da lista
create index paroquianos_comunidade_nome_idx
  on paroquianos (comunidade_id, nome)
  where arquivado_em is null;

-- ── dizimos ──────────────────────────────────────────────────────────────────
-- cada linha é UMA contribuição. A grade ano×mês soma as contribuições do mês.
-- valor em centavos (integer) — dinheiro em float é bug garantido.
create table dizimos (
  id                 uuid primary key default gen_random_uuid(),
  paroquiano_id      uuid not null references paroquianos (id) on delete restrict,
  ano                smallint not null check (ano between 2000 and 2100),
  mes                smallint not null check (mes between 1 and 12),
  valor_centavos     integer  not null check (valor_centavos > 0),
  registrado_por     uuid references perfis (id) on delete set null,
  -- uuid gerado no device ANTES de enviar. É a trava de idempotência da fila
  -- offline: se o app reenvia a mesma mutação, o unique derruba a duplicata.
  client_mutation_id uuid not null,
  criado_em          timestamptz not null default now(),
  constraint dizimos_mutation_unico unique (client_mutation_id)
);

-- somatório por paroquiano/ano/mês (o que a grade pinta) puxa por aqui
create index dizimos_grade_idx on dizimos (paroquiano_id, ano, mes);
