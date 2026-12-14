-- 52 Encontros com Jesus: app "A Gaveta"
-- Executar uma vez no Supabase (SQL Editor) ou via `supabase db push`.

-- 1) Compras (uma linha por pedido Cakto). Escrita só pelo webhook (service role).
create table if not exists public.compradores (
  cakto_order_id text primary key,
  email text not null,
  plano text not null check (plano in ('basico','completo')),
  status text not null default 'ativo' check (status in ('ativo','revogado')),
  nome text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists compradores_email_idx on public.compradores (lower(email));
alter table public.compradores enable row level security;

drop policy if exists "comprador le as proprias compras" on public.compradores;
create policy "comprador le as proprias compras" on public.compradores
  for select to authenticated
  using (lower(email) = lower(auth.jwt() ->> 'email'));
-- (sem policies de insert/update/delete: só a service role, no webhook, escreve aqui)

-- 2) Plano efetivo do utilizador autenticado: completo ganha; revogado não conta.
create or replace function public.plano_atual()
returns text language sql stable security definer set search_path = public as $$
  select case
    when exists (select 1 from public.compradores c
                 where lower(c.email) = lower(auth.jwt() ->> 'email') and c.status = 'ativo' and c.plano = 'completo') then 'completo'
    when exists (select 1 from public.compradores c
                 where lower(c.email) = lower(auth.jwt() ->> 'email') and c.status = 'ativo' and c.plano = 'basico') then 'basico'
    else null
  end;
$$;
revoke all on function public.plano_atual() from public, anon;
grant execute on function public.plano_atual() to authenticated;

-- 3) Progresso: um encontro concluído por linha, em ordem, no máximo um por dia.
create table if not exists public.progresso (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  numero smallint not null check (numero between 1 and 52),
  dia date not null,
  concluido_em timestamptz not null default now(),
  primary key (user_id, numero),
  unique (user_id, dia)
);
alter table public.progresso enable row level security;
drop policy if exists "progresso: ler o proprio" on public.progresso;
create policy "progresso: ler o proprio" on public.progresso for select to authenticated using (user_id = auth.uid());
drop policy if exists "progresso: inserir o proprio" on public.progresso;
create policy "progresso: inserir o proprio" on public.progresso for insert to authenticated with check (user_id = auth.uid());

create or replace function public.validar_progresso()
returns trigger language plpgsql security definer set search_path = public as $$
declare limite int; ultimo int;
begin
  limite := case public.plano_atual() when 'completo' then 52 when 'basico' then 26 else 0 end;
  if new.numero > limite then
    raise exception 'encontro_fora_do_plano' using errcode = 'P0001';
  end if;
  select coalesce(max(numero), 0) into ultimo from public.progresso where user_id = new.user_id;
  if new.numero <> ultimo + 1 then
    raise exception 'encontro_fora_de_ordem' using errcode = 'P0001';
  end if;
  if new.dia < current_date - 1 or new.dia > current_date + 1 then
    raise exception 'dia_invalido' using errcode = 'P0001';
  end if;
  return new;
end $$;
drop trigger if exists progresso_validar on public.progresso;
create trigger progresso_validar before insert on public.progresso for each row execute function public.validar_progresso();

-- 4) Diário da Gaveta: uma linha por noite.
create table if not exists public.diario (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  dia date not null,
  numero smallint check (numero between 1 and 52),
  texto text not null check (char_length(texto) between 1 and 280),
  atualizado_em timestamptz not null default now(),
  primary key (user_id, dia)
);
alter table public.diario enable row level security;
drop policy if exists "diario: tudo no proprio" on public.diario;
create policy "diario: tudo no proprio" on public.diario for all to authenticated
  using (user_id = auth.uid() and public.plano_atual() is not null)
  with check (user_id = auth.uid() and public.plano_atual() is not null);

-- 5) Raio-X da Casa (só Plano Completo): resultados privados.
create table if not exists public.raiox (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  respostas jsonb not null,
  resultado jsonb not null,
  criado_em timestamptz not null default now()
);
alter table public.raiox enable row level security;
drop policy if exists "raiox: ler o proprio" on public.raiox;
create policy "raiox: ler o proprio" on public.raiox for select to authenticated using (user_id = auth.uid() and public.plano_atual() = 'completo');
drop policy if exists "raiox: inserir o proprio" on public.raiox;
create policy "raiox: inserir o proprio" on public.raiox for insert to authenticated with check (user_id = auth.uid() and public.plano_atual() = 'completo');
