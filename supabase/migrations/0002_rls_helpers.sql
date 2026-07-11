-- Funções helper de RLS. Ficam em security definer pra ler perfis sem cair
-- na própria policy (senão vira recursão infinita na hora de checar acesso).
-- search_path travado em '' por segurança — nome qualificado em tudo.

create or replace function public.fn_meu_papel()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select p.papel
  from public.perfis p
  where p.user_id = auth.uid()
    and p.status = 'ativo'
$$;

create or replace function public.fn_sou_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(public.fn_meu_papel() = 'admin', false)
$$;

-- Conjunto de comunidades que o usuário logado alcança.
-- Admin ativo vê todas; operador ativo vê só as vinculadas.
create or replace function public.fn_minhas_comunidades()
returns setof uuid
language sql
stable
security definer
set search_path = ''
as $$
  select c.id
  from public.comunidades c
  where public.fn_sou_admin()
  union
  select oc.comunidade_id
  from public.operador_comunidade oc
  join public.perfis p on p.id = oc.perfil_id
  where p.user_id = auth.uid()
    and p.status = 'ativo'
$$;
