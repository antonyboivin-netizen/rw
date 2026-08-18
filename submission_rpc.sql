-- ==========================================================
-- Numérotation atomique des factures (FAC-2026-0001)
-- ==========================================================

alter table organizations
  add column if not exists numero_facture_prefixe text not null default 'FAC',
  add column if not exists prochain_numero_facture integer not null default 1;

create or replace function next_invoice_number()
returns text
language plpgsql
security definer
as $$
declare
  org record;
  numero text;
begin
  select id, numero_facture_prefixe, prochain_numero_facture
  into org
  from organizations
  where id = current_org_id()
  for update;

  numero := org.numero_facture_prefixe || '-' || to_char(now(), 'YYYY') || '-' ||
            lpad(org.prochain_numero_facture::text, 4, '0');

  update organizations
  set prochain_numero_facture = prochain_numero_facture + 1
  where id = org.id;

  return numero;
end;
$$;
