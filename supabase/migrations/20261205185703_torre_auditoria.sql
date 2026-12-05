create table public.ssd_audit_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

create table public.ssd_audit_items (
  id text primary key,
  position smallint unique not null,
  title text not null,
  outcome text not null,
  owner text not null default 'Equipe SSD' check (length(btrim(owner)) between 1 and 120),
  due_on date not null,
  depends_on text references public.ssd_audit_items(id),
  checklist text[] not null check (cardinality(checklist) > 0),
  checked integer[] not null default '{}',
  status text not null default 'todo' check (status in ('todo','active','review','blocked','done')),
  blocker text not null default '' check (length(blocker) <= 1500),
  next_action text not null default '' check (length(next_action) <= 1500),
  review_on date,
  evidence text not null default '' check (length(evidence) <= 2500),
  validated_by text not null default '' check (length(validated_by) <= 120),
  validated_at timestamptz,
  change_reason text not null default '' check (length(change_reason) <= 500),
  history jsonb not null default '[]',
  updated_at timestamptz not null default now(),
  check (status <> 'blocked' or (btrim(blocker) <> '' and btrim(next_action) <> '' and review_on is not null)),
  check (status <> 'done' or (btrim(evidence) <> '' and btrim(validated_by) <> '' and validated_at is not null))
);

alter table public.ssd_audit_admins enable row level security;
alter table public.ssd_audit_items enable row level security;
revoke all on public.ssd_audit_admins, public.ssd_audit_items from public, anon, authenticated;
grant select on public.ssd_audit_admins, public.ssd_audit_items to authenticated;
grant update (owner, due_on, checked, status, blocker, next_action, review_on, evidence, validated_by, change_reason)
  on public.ssd_audit_items to authenticated;

create policy ssd_audit_admin_self on public.ssd_audit_admins for select to authenticated
  using (user_id = (select auth.uid()));
create policy ssd_audit_select on public.ssd_audit_items for select to authenticated
  using (exists (select 1 from public.ssd_audit_admins where user_id = (select auth.uid())));
create policy ssd_audit_update on public.ssd_audit_items for update to authenticated
  using (exists (select 1 from public.ssd_audit_admins where user_id = (select auth.uid())))
  with check (exists (select 1 from public.ssd_audit_admins where user_id = (select auth.uid())));

create schema if not exists ssd_internal;
revoke all on schema ssd_internal from public, anon, authenticated;

create function ssd_internal.ssd_audit_track_update() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  if exists (select 1 from unnest(new.checked) as c(i) where i is null or i < 1 or i > cardinality(new.checklist))
    or cardinality(new.checked) <> (select count(distinct i) from unnest(new.checked) as c(i)) then
    raise exception 'Checklist inválido.' using errcode = '23514';
  end if;
  if new.due_on <> old.due_on and btrim(new.change_reason) = '' then
    raise exception 'Informe o motivo da alteração do prazo.' using errcode = '23514';
  end if;
  if new.status = 'done' then
    if cardinality(new.checked) <> cardinality(new.checklist) then
      raise exception 'Conclua todo o checklist.' using errcode = '23514';
    end if;
    if new.depends_on is not null and not exists (
      select 1 from public.ssd_audit_items where id = new.depends_on and status = 'done'
    ) then
      raise exception 'Conclua primeiro a entrega da qual este item depende.' using errcode = '23514';
    end if;
    new.validated_at := case
      when old.status <> 'done' or old.validated_by <> new.validated_by or old.evidence <> new.evidence then clock_timestamp()
      else old.validated_at end;
  else
    new.validated_at := null;
  end if;
  if new is distinct from old then
    new.history := old.history || jsonb_build_array(jsonb_build_object(
      'at', clock_timestamp(), 'actor', auth.uid(), 'from', old.status, 'to', new.status,
      'old_due', old.due_on, 'new_due', new.due_on, 'reason', new.change_reason,
      'old_owner', old.owner, 'new_owner', new.owner, 'validated_by', new.validated_by
    ));
    new.updated_at := clock_timestamp();
  end if;
  new.change_reason := '';
  return new;
end;
$$;

revoke all on function ssd_internal.ssd_audit_track_update() from public, anon, authenticated;
create trigger ssd_audit_track_update before update on public.ssd_audit_items
  for each row execute function ssd_internal.ssd_audit_track_update();

insert into public.ssd_audit_items
  (id,position,title,outcome,due_on,depends_on,checklist,checked,status,evidence,validated_by,validated_at)
values
  ('acesso',1,'Acesso privado à Torre','Entrar na Torre com a conta autorizada e proteger as rotas internas.',
    '2026-12-05',null,array['Confirmar acesso à Torre com a conta administrativa','Verificar redirecionamento sem sessão','Conferir noindex e ausência no sitemap'],
    array[1,2,3],'done','https://github.com/DianaVoltolini/ssd-tecnologia/pull/3','Diana',now()),
  ('auditoria',2,'Auditoria de implantação','Acompanhar as entregas, registrar evidências e replanejar prazos na Torre.',
    '2026-12-11','acesso',array['Abrir a Visão Geral e o menu Auditoria','Salvar prazo, status e checklist em uma ficha','Conferir filtros, histórico e evidência de conclusão'],
    '{}','review','','',null),
  ('cadastros',3,'Clientes e equipamentos','Cadastrar clientes e associar cada equipamento ao cadastro correto.',
    '2026-12-18','auditoria',array['Cadastrar um cliente piloto','Vincular um equipamento ao cliente','Editar e confirmar a manutenção do vínculo'],
    '{}','todo','','',null),
  ('atendimentos',4,'Atendimentos','Acompanhar chamados do registro ao encerramento.',
    '2027-01-08','cadastros',array['Abrir chamado vinculado ao cliente','Registrar andamento, pendência e solução','Encerrar e consultar o histórico'],
    '{}','todo','','',null),
  ('suporte',5,'Suporte remoto com RustDesk','Validar a página de suporte e o atendimento remoto autorizado.',
    '2027-01-15','atendimentos',array['Validar a página de suporte','Obter autorização do cliente piloto','Registrar início e encerramento da sessão'],
    '{}','todo','','',null),
  ('vpn',6,'Piloto WireGuard','Validar a VPN no escopo autorizado e testar a revogação.',
    '2027-02-05','suporte',array['Definir ambiente piloto e registrar autorização','Validar acesso restrito ao escopo','Testar revogação e documentar resultado'],
    '{}','todo','','',null),
  ('homologacao',7,'Homologação e publicação','Aprovar a operação após percorrer o fluxo completo.',
    '2027-02-12','vpn',array['Percorrer o fluxo com dados de teste','Conferir permissões, documentação e reversão','Registrar aprovação antes da publicação'],
    '{}','todo','','',null);
