-- Suporte inicial antes dos cadastros. A VPN fica após a homologação do fluxo de atendimento.
-- A mudança de posição usa uma faixa temporária para evitar conflito com a chave única.
update public.ssd_audit_items
set position = position + 1000
where id in ('suporte', 'cadastros', 'atendimentos', 'homologacao', 'vpn');

update public.ssd_audit_items
set position = case id
    when 'suporte' then 3
    when 'cadastros' then 4
    when 'atendimentos' then 5
    when 'homologacao' then 6
    when 'vpn' then 7
  end,
  depends_on = case id
    when 'suporte' then 'auditoria'
    when 'cadastros' then 'suporte'
    when 'atendimentos' then 'cadastros'
    when 'homologacao' then 'atendimentos'
    when 'vpn' then 'homologacao'
  end,
  due_on = case
    when id = 'suporte' and due_on = date '2027-01-15' then date '2026-12-14'
    when id = 'homologacao' and due_on = date '2027-02-12' then date '2027-01-29'
    else due_on
  end,
  outcome = case
    when id = 'suporte' then 'Publicar a página de suporte e validar a conexão portátil com aprovação na tela.'
    when id = 'homologacao' then 'Homologar o fluxo de suporte e atendimento antes do piloto de VPN.'
    else outcome
  end,
  status = case when id = 'suporte' and status = 'todo' then 'active' else status end,
  change_reason = 'Suporte remoto inicial passou à frente dos cadastros. VPN ficou para a última etapa.'
where id in ('suporte', 'cadastros', 'atendimentos', 'homologacao', 'vpn');
