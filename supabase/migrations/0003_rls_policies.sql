-- RLS liga em tudo. Regra geral: admin faz tudo; operador ativo só mexe
-- no que pertence às comunidades dele. Ninguém pendente/suspenso escreve.

alter table comunidades         enable row level security;
alter table perfis              enable row level security;
alter table operador_comunidade enable row level security;
alter table paroquianos         enable row level security;
alter table dizimos             enable row level security;

-- ── comunidades ──────────────────────────────────────────────────────────────
create policy comunidades_leitura on comunidades
  for select using (id in (select public.fn_minhas_comunidades()));

-- só admin cria/edita/apaga comunidade
create policy comunidades_admin on comunidades
  for all using (public.fn_sou_admin()) with check (public.fn_sou_admin());

-- ── perfis ───────────────────────────────────────────────────────────────────
-- cada um enxerga o próprio perfil; admin enxerga todos
create policy perfis_leitura on perfis
  for select using (user_id = auth.uid() or public.fn_sou_admin());

-- aprovar operador (pendente -> ativo) e trocar papel é coisa de admin
create policy perfis_admin_escreve on perfis
  for all using (public.fn_sou_admin()) with check (public.fn_sou_admin());

-- ── operador_comunidade ──────────────────────────────────────────────────────
create policy oc_leitura on operador_comunidade
  for select using (
    public.fn_sou_admin()
    or perfil_id in (select id from perfis where user_id = auth.uid())
  );

create policy oc_admin on operador_comunidade
  for all using (public.fn_sou_admin()) with check (public.fn_sou_admin());

-- ── paroquianos ──────────────────────────────────────────────────────────────
create policy paroquianos_leitura on paroquianos
  for select using (comunidade_id in (select public.fn_minhas_comunidades()));

-- insert/update/delete só nas comunidades do usuário (admin passa por fn_minhas_comunidades)
create policy paroquianos_insere on paroquianos
  for insert with check (comunidade_id in (select public.fn_minhas_comunidades()));

create policy paroquianos_edita on paroquianos
  for update using (comunidade_id in (select public.fn_minhas_comunidades()))
  with check (comunidade_id in (select public.fn_minhas_comunidades()));

-- ── dizimos ──────────────────────────────────────────────────────────────────
-- amarra o dízimo à comunidade do paroquiano dono do lançamento
create policy dizimos_leitura on dizimos
  for select using (
    paroquiano_id in (
      select id from paroquianos
      where comunidade_id in (select public.fn_minhas_comunidades())
    )
  );

create policy dizimos_insere on dizimos
  for insert with check (
    paroquiano_id in (
      select id from paroquianos
      where comunidade_id in (select public.fn_minhas_comunidades())
    )
  );

-- corrigir lançamento errado; apagar contribuição é raro, mas admin pode
create policy dizimos_edita on dizimos
  for update using (
    paroquiano_id in (
      select id from paroquianos
      where comunidade_id in (select public.fn_minhas_comunidades())
    )
  ) with check (
    paroquiano_id in (
      select id from paroquianos
      where comunidade_id in (select public.fn_minhas_comunidades())
    )
  );

create policy dizimos_apaga on dizimos
  for delete using (public.fn_sou_admin());
