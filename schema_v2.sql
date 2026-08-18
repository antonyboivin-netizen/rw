-- ==========================================================
-- RPC appelée juste après auth.signUp() pour créer l'organisation
-- du nouveau client et son profil "admin" en une seule transaction.
-- ==========================================================

create or replace function create_organization_and_admin(
  org_name text,
  org_slug text,
  admin_full_name text,
  admin_email text
)
returns uuid
language plpgsql
security definer
as $$
declare
  new_org_id uuid;
begin
  if exists (select 1 from profiles where id = auth.uid()) then
    raise exception 'Un profil existe déjà pour cet utilisateur.';
  end if;

  insert into organizations (name, slug)
  values (org_name, org_slug)
  returning id into new_org_id;

  insert into profiles (id, organization_id, full_name, email, role)
  values (auth.uid(), new_org_id, admin_full_name, admin_email, 'admin');

  -- Emplacement et matériaux de démarrage pour que le compte ne soit pas vide
  insert into locations (organization_id, name) values (new_org_id, 'Lévis');

  insert into materials (organization_id, name, densite_t_par_m3)
  values
    (new_org_id, 'Pierre 0-3/4', 1.600),
    (new_org_id, 'Gravier MG-20', 1.700),
    (new_org_id, 'Sable', 1.500),
    (new_org_id, 'Terre à jardin', 1.100);

  return new_org_id;
end;
$$;

-- Fonction utilisée pour inviter un employé/gestionnaire/représentant
-- existant (créé via Supabase Auth) dans l'organisation de l'admin appelant.
create or replace function attach_profile_to_current_org(
  target_user_id uuid,
  target_full_name text,
  target_email text,
  target_role text
)
returns void
language plpgsql
security definer
as $$
begin
  if current_role_name() <> 'admin' then
    raise exception 'Seul un administrateur peut ajouter des utilisateurs.';
  end if;

  insert into profiles (id, organization_id, full_name, email, role)
  values (target_user_id, current_org_id(), target_full_name, target_email, target_role);
end;
$$;
