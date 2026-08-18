-- ==========================================================
-- CHANTIERPRO — Extension v2
-- À exécuter APRÈS schema.sql, rls.sql, signup_rpc.sql, submission_rpc.sql
-- Ajoute : photos partout, machines (suivi + location + entretien),
-- factures, rencontres des représentants (mesures + photos),
-- jetons Google Agenda, et catégories de matériaux détaillées
-- (agrégat, asphalte, pavé, bordure, insertion de pavé).
-- ==========================================================

-- ---------- Catégories de matériaux + unité de facturation ----------
alter table materials
  add column if not exists categorie text not null default 'agregat'
    check (categorie in ('agregat','asphalte','pave','bordure','insertion_pave','autre')),
  add column if not exists unite_facturation text not null default 'tonne'
    check (unite_facturation in ('tonne','m2','pi_lin','m_lin','unite'));

-- ---------- Lignes de soumission : support surface / linéaire ----------
alter table submission_items
  add column if not exists type_calcul text not null default 'tonnage'
    check (type_calcul in ('tonnage','surface','lineaire')),
  add column if not exists superficie_m2 numeric(10,3),
  add column if not exists longueur_lineaire numeric(10,2),
  add column if not exists unite_lineaire text check (unite_lineaire in ('pi','m'));

-- ---------- PHOTOS (polymorphe : rencontres, projets, soumissions, machines, factures) ----------
create table photos (
  id uuid primary key default uuid_generate_v4(),
  organization_id uuid not null references organizations(id) on delete cascade,
  entity_type text not null check (entity_type in
    ('projet','soumission','rencontre','machine','facture','entretien_machine')),
  entity_id uuid not null,
  url text not null,
  legende text,
  uploaded_by uuid references profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
create index photos_org_idx on photos(organization_id);
create index photos_entity_idx on photos(entity_type, entity_id);

-- ---------- MACHINES (équipements de l'entreprise) ----------
create table machines (
  id uuid primary key default uuid_generate_v4(),
  organization_id uuid not null references organizations(id) on delete cascade,
  nom text not null,
  type text,
  numero_serie text,
  annee integer,
  statut text not null default 'disponible'
    check (statut in ('disponible','en_utilisation','en_reparation','louee_a_client')),
  taux_horaire_interne numeric(10,2) default 0,
  taux_location_client_jour numeric(10,2) default 0,
  taux_location_client_heure numeric(10,2) default 0,
  notes text,
  created_at timestamptz not null default now()
);
create index machines_org_idx on machines(organization_id);

-- ---------- ENTRETIEN / RÉPARATION DES MACHINES ----------
create table machine_maintenance (
  id uuid primary key default uuid_generate_v4(),
  organization_id uuid not null references organizations(id) on delete cascade,
  machine_id uuid not null references machines(id) on delete cascade,
  date_entretien date not null default current_date,
  type text not null default 'entretien' check (type in ('entretien','reparation','inspection')),
  description text not null,
  cout numeric(10,2) not null default 0,
  fournisseur text,
  created_by uuid references profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
create index machine_maintenance_org_idx on machine_maintenance(organization_id);
create index machine_maintenance_machine_idx on machine_maintenance(machine_id);

-- ---------- LOCATIONS DE MACHINES (revenu client OU dépense fournisseur) ----------
create table machine_rentals (
  id uuid primary key default uuid_generate_v4(),
  organization_id uuid not null references organizations(id) on delete cascade,
  type text not null check (type in ('location_client','location_fournisseur')),
  machine_id uuid references machines(id) on delete set null,
  fournisseur_nom text,
  project_id uuid references projects(id) on delete set null,
  client_id uuid references clients(id) on delete set null,
  date_debut date not null,
  date_fin date,
  taux numeric(10,2) not null default 0,
  unite_taux text not null default 'jour' check (unite_taux in ('heure','jour','semaine','mois')),
  quantite numeric(10,2) not null default 1,
  montant_total numeric(12,2) not null default 0,
  notes text,
  created_by uuid references profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
create index machine_rentals_org_idx on machine_rentals(organization_id);
create index machine_rentals_machine_idx on machine_rentals(machine_id);

-- ---------- FACTURES ----------
create table invoices (
  id uuid primary key default uuid_generate_v4(),
  organization_id uuid not null references organizations(id) on delete cascade,
  numero text not null,
  project_id uuid references projects(id) on delete set null,
  client_id uuid references clients(id) on delete set null,
  submission_id uuid references submissions(id) on delete set null,
  statut text not null default 'brouillon'
    check (statut in ('brouillon','envoyee','payee','en_retard','annulee')),
  date_emission date not null default current_date,
  date_echeance date,
  sous_total numeric(12,2) not null default 0,
  taux_taxes numeric(5,4) not null default 0.14975,
  total numeric(12,2) not null default 0,
  notes text,
  created_by uuid references profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (organization_id, numero)
);
create index invoices_org_idx on invoices(organization_id);

create table invoice_items (
  id uuid primary key default uuid_generate_v4(),
  invoice_id uuid not null references invoices(id) on delete cascade,
  organization_id uuid not null references organizations(id) on delete cascade,
  description text not null,
  quantite numeric(10,2) not null default 1,
  unite text default 'unité',
  prix_unitaire numeric(10,2) not null default 0,
  sous_total numeric(12,2) not null default 0,
  ordre integer not null default 0
);
create index invoice_items_invoice_idx on invoice_items(invoice_id);

-- ---------- RENCONTRES DES REPRÉSENTANTS ----------
create table meetings (
  id uuid primary key default uuid_generate_v4(),
  organization_id uuid not null references organizations(id) on delete cascade,
  representant_id uuid references profiles(id) on delete set null,
  client_nom text not null,
  telephone text,
  courriel text,
  adresse text,
  date_rencontre timestamptz not null default now(),
  statut text not null default 'a_faire'
    check (statut in ('a_faire','complete','transforme_en_soumission')),
  notes_brutes text,
  notes_resumees text,
  project_id uuid references projects(id) on delete set null,
  submission_id uuid references submissions(id) on delete set null,
  google_event_id text,
  created_by uuid references profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index meetings_org_idx on meetings(organization_id);
create index meetings_representant_idx on meetings(representant_id);

-- ---------- MESURES PRISES LORS D'UNE RENCONTRE ----------
create table meeting_measurements (
  id uuid primary key default uuid_generate_v4(),
  meeting_id uuid not null references meetings(id) on delete cascade,
  organization_id uuid not null references organizations(id) on delete cascade,
  categorie text not null check (categorie in ('agregat','asphalte','pave','bordure','insertion_pave','autre')),
  description text,
  longueur_m numeric(8,2),
  largeur_m numeric(8,2),
  epaisseur_cm numeric(8,2),
  longueur_lineaire numeric(10,2),
  unite_lineaire text check (unite_lineaire in ('pi','m')),
  notes text,
  ordre integer not null default 0
);
create index meeting_measurements_meeting_idx on meeting_measurements(meeting_id);

-- ---------- JETONS GOOGLE AGENDA (par utilisateur) ----------
create table google_tokens (
  profile_id uuid primary key references profiles(id) on delete cascade,
  organization_id uuid not null references organizations(id) on delete cascade,
  refresh_token text not null,
  access_token text,
  expiry timestamptz,
  calendar_id text default 'primary',
  connected_at timestamptz not null default now()
);
