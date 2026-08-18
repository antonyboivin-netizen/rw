-- ==========================================================
-- CHANTIERPRO — RLS v2 (à exécuter après schema_v2.sql)
-- ==========================================================

alter table photos enable row level security;
alter table machines enable row level security;
alter table machine_maintenance enable row level security;
alter table machine_rentals enable row level security;
alter table invoices enable row level security;
alter table invoice_items enable row level security;
alter table meetings enable row level security;
alter table meeting_measurements enable row level security;
alter table google_tokens enable row level security;

-- ---------- PHOTOS ----------
create policy "photos_select" on photos for select
  using (organization_id = current_org_id());
create policy "photos_insert" on photos for insert
  with check (organization_id = current_org_id());
create policy "photos_delete_owner_or_admin" on photos for delete
  using (
    organization_id = current_org_id()
    and (uploaded_by = auth.uid() or current_role_name() in ('admin','gestionnaire'))
  );

-- ---------- MACHINES ----------
create policy "machines_select" on machines for select
  using (organization_id = current_org_id());
create policy "machines_write" on machines for all
  using (organization_id = current_org_id() and current_role_name() in ('admin','gestionnaire'))
  with check (organization_id = current_org_id() and current_role_name() in ('admin','gestionnaire'));

-- ---------- MACHINE_MAINTENANCE ----------
create policy "maintenance_select" on machine_maintenance for select
  using (organization_id = current_org_id());
create policy "maintenance_write" on machine_maintenance for all
  using (organization_id = current_org_id() and current_role_name() in ('admin','gestionnaire'))
  with check (organization_id = current_org_id() and current_role_name() in ('admin','gestionnaire'));

-- ---------- MACHINE_RENTALS ----------
create policy "rentals_select" on machine_rentals for select
  using (organization_id = current_org_id());
create policy "rentals_write" on machine_rentals for all
  using (organization_id = current_org_id() and current_role_name() in ('admin','gestionnaire'))
  with check (organization_id = current_org_id() and current_role_name() in ('admin','gestionnaire'));

-- ---------- INVOICES ----------
create policy "invoices_select" on invoices for select
  using (organization_id = current_org_id());
create policy "invoices_write" on invoices for all
  using (organization_id = current_org_id() and current_role_name() in ('admin','gestionnaire'))
  with check (organization_id = current_org_id() and current_role_name() in ('admin','gestionnaire'));

-- ---------- INVOICE_ITEMS ----------
create policy "invoice_items_select" on invoice_items for select
  using (organization_id = current_org_id());
create policy "invoice_items_write" on invoice_items for all
  using (organization_id = current_org_id() and current_role_name() in ('admin','gestionnaire'))
  with check (organization_id = current_org_id() and current_role_name() in ('admin','gestionnaire'));

-- ---------- MEETINGS ----------
-- Un représentant voit et gère ses propres rencontres ; admin/gestionnaire voient tout.
create policy "meetings_select" on meetings for select
  using (
    organization_id = current_org_id()
    and (
      current_role_name() in ('admin','gestionnaire')
      or representant_id = auth.uid()
    )
  );
create policy "meetings_write" on meetings for all
  using (
    organization_id = current_org_id()
    and (
      current_role_name() in ('admin','gestionnaire')
      or representant_id = auth.uid()
    )
  )
  with check (
    organization_id = current_org_id()
    and (
      current_role_name() in ('admin','gestionnaire')
      or representant_id = auth.uid()
    )
  );

-- ---------- MEETING_MEASUREMENTS (même règle que meetings) ----------
create policy "meeting_measurements_select" on meeting_measurements for select
  using (
    organization_id = current_org_id()
    and (
      current_role_name() in ('admin','gestionnaire')
      or exists (
        select 1 from meetings m
        where m.id = meeting_measurements.meeting_id and m.representant_id = auth.uid()
      )
    )
  );
create policy "meeting_measurements_write" on meeting_measurements for all
  using (
    organization_id = current_org_id()
    and (
      current_role_name() in ('admin','gestionnaire')
      or exists (
        select 1 from meetings m
        where m.id = meeting_measurements.meeting_id and m.representant_id = auth.uid()
      )
    )
  )
  with check (organization_id = current_org_id());

-- ---------- GOOGLE_TOKENS (strictement privé à chaque utilisateur) ----------
create policy "google_tokens_owner_only" on google_tokens for all
  using (profile_id = auth.uid())
  with check (profile_id = auth.uid());
