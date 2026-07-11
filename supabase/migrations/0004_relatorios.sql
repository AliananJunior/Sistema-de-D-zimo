-- Agregações que a UI consome direto, já respeitando a RLS
-- (security invoker: roda com a permissão de quem chamou).

-- Grade ano×mês de um paroquiano: soma das contribuições por mês.
-- Retorna só meses que têm algo — o front completa os 12 com zero.
create or replace function public.fn_grade_paroquiano(p_paroquiano_id uuid, p_ano smallint)
returns table (mes smallint, total_centavos bigint, qtd_lancamentos bigint)
language sql
stable
security invoker
set search_path = public
as $$
  select d.mes,
         sum(d.valor_centavos)::bigint as total_centavos,
         count(*)::bigint             as qtd_lancamentos
  from dizimos d
  where d.paroquiano_id = p_paroquiano_id
    and d.ano = p_ano
  group by d.mes
$$;

-- Relatório por comunidade num período (soma total + nº de dizimistas distintos).
create or replace function public.fn_relatorio_comunidade(
  p_comunidade_id uuid,
  p_ano           smallint,
  p_mes_inicio    smallint default 1,
  p_mes_fim       smallint default 12
)
returns table (total_centavos bigint, qtd_dizimistas bigint, qtd_lancamentos bigint)
language sql
stable
security invoker
set search_path = public
as $$
  select coalesce(sum(d.valor_centavos), 0)::bigint    as total_centavos,
         count(distinct d.paroquiano_id)::bigint        as qtd_dizimistas,
         count(*)::bigint                                as qtd_lancamentos
  from dizimos d
  join paroquianos par on par.id = d.paroquiano_id
  where par.comunidade_id = p_comunidade_id
    and d.ano = p_ano
    and d.mes between p_mes_inicio and p_mes_fim
$$;
