-- Quem registrou o dízimo sai do servidor, não do cliente — cliente não é fonte
-- de verdade pra "quem fez". Pega o perfil do auth.uid() e carimba no insert.
create or replace function public.fn_carimbar_registrado_por()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.registrado_por is null then
    select p.id into new.registrado_por
    from public.perfis p
    where p.user_id = auth.uid();
  end if;
  return new;
end;
$$;

create trigger trg_carimbar_registrado_por
  before insert on dizimos
  for each row execute function public.fn_carimbar_registrado_por();
