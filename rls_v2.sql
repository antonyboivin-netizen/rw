-- ==========================================================
-- Génère le prochain numéro de soumission de façon atomique
-- (ex: SOU-2026-0001) et incrémente le compteur de l'organisation.
-- ==========================================================

create or replace function next_submission_number()
returns text
language plpgsql
security definer
as $$
declare
  org record;
  numero text;
begin
  select id, numero_soumission_prefixe, prochain_numero_soumission
  into org
  from organizations
  where id = current_org_id()
  for update;

  numero := org.numero_soumission_prefixe || '-' || to_char(now(), 'YYYY') || '-' ||
            lpad(org.prochain_numero_soumission::text, 4, '0');

  update organizations
  set prochain_numero_soumission = prochain_numero_soumission + 1
  where id = org.id;

  return numero;
end;
$$;
