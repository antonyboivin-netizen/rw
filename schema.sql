-- ==========================================================
-- CHANTIERPRO — Politiques RLS (Row Level Security)
-- Chaque table est cloisonnée par organization_id.
-- Rôles : admin > gestionnaire > representant > employe
-- ==========================================================

alter table organizations enable row level security;
alter table profiles enable row level security;
alter table locations enable row level security;
alter table materials enable row level security;
alter table material_prices enable row level security;
alter table clients enable row level security;
alter table projects enable row level security;
alter table submissions enable row level security;
alter table submission_items enable row level security;

-- ---------- ORGANIZATIONS ----------
create policy "org_select_own" on organizations for select
  using (id = current_org_id());

create policy "org_update_admin" on organizations for update
  using (id = current_org_id() and current_role_name() = 'admin');

-- ---------- PROFILES ----------
create policy "profiles_select_same_org" on profiles for select
  using (organization_id = current_org_id());

create policy "profiles_insert_self_signup" on profiles for insert
  with check (id = auth.uid());

create policy "profiles_update_admin_or_self" on profiles for update
  using (
    organization_id = current_org_id()
    and (current_role_name() = 'admin' or id = auth.uid())
  );

create policy "profiles_delete_admin" on profiles for delete
  using (organization_id = current_org_id() and current_role_name() = 'admin');

-- ---------- LOCATIONS ----------
create policy "locations_select" on locations for select
  using (organization_id = current_org_id());
create policy "locations_write_admin_gestionnaire" on locations for all
  using (organization_id = current_org_id() and current_role_name() in ('admin','gestionnaire'))
  with check (organization_id = current_org_id() and current_role_name() in ('admin','gestionnaire'));

-- ---------- MATERIALS ----------
create policy "materials_select" on materials for select
  using (organization_id = current_org_id());
create policy "materials_write_admin_gestionnaire" on materials for all
  using (organization_id = current_org_id() and current_role_name() in ('admin','gestionnaire'))
  with check (organization_id = current_org_id() and current_role_name() in ('admin','gestionnaire'));

-- ---------- MATERIAL_PRICES ----------
create policy "prices_select" on material_prices for select
  using (organization_id = current_org_id());
create policy "prices_write_admin_gestionnaire" on material_prices for all
  using (organization_id = current_org_id() and current_role_name() in ('admin','gestionnaire'))
  with check (organization_id = current_org_id() and current_role_name() in ('admin','gestionnaire'));

-- ---------- CLIENTS ----------
create policy "clients_select" on clients for select
  using (organization_id = current_org_id());
create policy "clients_write" on clients for all
  using (organization_id = current_org_id() and current_role_name() in ('admin','gestionnaire','representant'))
  with check (organization_id = current_org_id() and current_role_name() in ('admin','gestionnaire','representant'));

-- ---------- PROJECTS ----------
create policy "projects_select" on projects for select
  using (organization_id = current_org_id());
create policy "projects_write" on projects for all
  using (organization_id = current_org_id() and current_role_name() in ('admin','gestionnaire','representant'))
  with check (organization_id = current_org_id() and current_role_name() in ('admin','gestionnaire','representant'));

-- ---------- SUBMISSIONS ----------
create policy "submissions_select" on submissions for select
  using (organization_id = current_org_id());
create policy "submissions_write" on submissions for all
  using (organization_id = current_org_id() and current_role_name() in ('admin','gestionnaire','representant'))
  with check (organization_id = current_org_id() and current_role_name() in ('admin','gestionnaire','representant'));

-- ---------- SUBMISSION_ITEMS ----------
create policy "items_select" on submission_items for select
  using (organization_id = current_org_id());
create policy "items_write" on submission_items for all
  using (organization_id = current_org_id() and current_role_name() in ('admin','gestionnaire','representant'))
  with check (organization_id = current_org_id() and current_role_name() in ('admin','gestionnaire','representant'));

-- Note : le rôle "employe" a un accès lecture seule partout (via les
-- policies "_select") mais aucune policy d'écriture ne le couvre,
-- donc toute tentative d'INSERT/UPDATE/DELETE lui est refusée.
