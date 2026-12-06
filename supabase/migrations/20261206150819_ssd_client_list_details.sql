create function public.ssd_list_clients(term text, page_index integer)
returns table (
  id uuid, name text, kind text, city text, uf text, active boolean,
  contact text, email text, phone text, equipment_count bigint
)
language sql stable security invoker set search_path = '' as $$
  select listed.id, listed.name, listed.kind, listed.city, listed.uf, listed.active,
    client.contact, client.email, client.phone,
    (select count(*) from public.ssd_equipment equipment where equipment.client_id = listed.id) as equipment_count
  from public.ssd_find_clients(term, page_index) listed
  join public.ssd_clients client on client.id = listed.id
  order by listed.name, listed.id;
$$;

revoke all on function public.ssd_list_clients(text, integer) from public, anon, authenticated;
grant execute on function public.ssd_list_clients(text, integer) to authenticated;
