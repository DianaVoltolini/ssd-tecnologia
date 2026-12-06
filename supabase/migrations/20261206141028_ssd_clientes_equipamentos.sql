create table public.ssd_clients (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('pf', 'pj')),
  document text,
  name text not null check (length(btrim(name)) between 1 and 255),
  trade_name text not null default '' check (length(trade_name) <= 255),
  contact text not null default '' check (length(contact) <= 255),
  email text not null default '' check (length(email) <= 255),
  phone text not null default '' check (phone = '' or phone ~ '^[0-9]{10,11}$'),
  cep text not null default '' check (cep = '' or cep ~ '^[0-9]{8}$'),
  street text not null default '' check (length(street) <= 255),
  district text not null default '' check (length(district) <= 255),
  city text not null default '' check (length(city) <= 255),
  uf text not null default '' check (uf = '' or uf in ('AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG','PA','PB','PR','PE','PI','RJ','RN','RO','RR','SC','SP','SE','TO')),
  number text not null default '' check (length(number) <= 255),
  complement text not null default '' check (length(complement) <= 255),
  notes text not null default '' check (length(notes) <= 2000),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (kind, document),
  check (document is null or (kind = 'pf' and document ~ '^[0-9]{11}$') or
    (kind = 'pj' and document ~ '^[A-Z0-9]{12}[0-9]{2}$'))
);

create table public.ssd_equipment (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.ssd_clients(id) on delete restrict,
  name text not null check (length(btrim(name)) between 1 and 160),
  responsible text not null check (length(btrim(responsible)) between 1 and 160),
  department text not null check (length(btrim(department)) between 1 and 160),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create index ssd_equipment_client_idx on public.ssd_equipment(client_id);
create index ssd_clients_listing_idx on public.ssd_clients(name, id);

alter table public.ssd_clients enable row level security;
alter table public.ssd_equipment enable row level security;
revoke all on public.ssd_clients, public.ssd_equipment from public, anon, authenticated;
grant select on public.ssd_clients, public.ssd_equipment to authenticated;
grant insert (kind, document, name, trade_name, contact, email, phone, cep, street, district, city, uf, number, complement, notes, active)
  on public.ssd_clients to authenticated;
grant update (kind, document, name, trade_name, contact, email, phone, cep, street, district, city, uf, number, complement, notes, active)
  on public.ssd_clients to authenticated;
grant insert (client_id, name, responsible, department, active) on public.ssd_equipment to authenticated;
grant update (name, responsible, department, active) on public.ssd_equipment to authenticated;

create policy ssd_clients_admin on public.ssd_clients for all to authenticated
  using (exists (select 1 from public.ssd_audit_admins where user_id = (select auth.uid())))
  with check (exists (select 1 from public.ssd_audit_admins where user_id = (select auth.uid())));
create policy ssd_equipment_admin on public.ssd_equipment for all to authenticated
  using (exists (select 1 from public.ssd_audit_admins where user_id = (select auth.uid())))
  with check (exists (select 1 from public.ssd_audit_admins where user_id = (select auth.uid())));

create function public.ssd_find_clients(term text, page_index integer)
returns table(id uuid, name text, kind text, city text, uf text, active boolean)
language sql stable security invoker set search_path = '' as $$
  select c.id, c.name, c.kind, c.city, c.uf, c.active
  from public.ssd_clients c
  cross join (select lower(left(btrim(coalesce(term, '')), 120)) as q) input
  where input.q = ''
    or strpos(lower(c.name), input.q) > 0
    or strpos(lower(c.trade_name), input.q) > 0
    or exists (select 1 from public.ssd_equipment e
      where e.client_id = c.id and strpos(lower(e.name), input.q) > 0)
  order by c.name, c.id
  limit 31 offset (greatest(0, least(10000, coalesce(page_index, 0))) * 30);
$$;

revoke all on function public.ssd_find_clients(text, integer) from public, anon, authenticated;
grant execute on function public.ssd_find_clients(text, integer) to authenticated;
