-- Roda depois das migrations (supabase db reset já chama). Serve pra deixar o
-- ambiente local utilizável de cara: um admin e uma comunidade de exemplo.
--
-- O PRIMEIRO admin é o ovo-galinha do sistema: signup tá desligado e provisionar
-- operador exige um admin já logado. Então o admin zero nasce aqui, direto no banco.

-- cria o usuário de auth do admin (senha: admin12345)
insert into auth.users (id, email, encrypted_password, email_confirmed_at, aud, role)
values (
  '00000000-0000-0000-0000-000000000001',
  'admin@paroquia.local',
  crypt('admin12345', gen_salt('bf')),
  now(),
  'authenticated',
  'authenticated'
)
on conflict (id) do nothing;

insert into public.perfis (user_id, nome, papel, status)
values ('00000000-0000-0000-0000-000000000001', 'Administrador', 'admin', 'ativo')
on conflict (user_id) do nothing;

insert into public.comunidades (nome)
values ('Matriz'), ('Nossa Senhora Aparecida')
on conflict (nome) do nothing;
