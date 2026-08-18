"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import PhotoGallery from "@/components/PhotoGallery";
import type { Machine, MachineMaintenance, MachineRental } from "@/lib/types";
import { STATUT_MACHINE_LABELS, type StatutMachine } from "@/lib/types";

export default function MachineDetailPage() {
  const params = useParams<{ id: string }>();
  const supabase = createClient();

  const [machine, setMachine] = useState<Machine | null>(null);
  const [orgId, setOrgId] = useState("");
  const [entretiens, setEntretiens] = useState<MachineMaintenance[]>([]);
  const [locations, setLocations] = useState<MachineRental[]>([]);

  const [entretienDesc, setEntretienDesc] = useState("");
  const [entretienCout, setEntretienCout] = useState("");
  const [entretienType, setEntretienType] = useState<"entretien" | "reparation" | "inspection">("entretien");

  const [projets, setProjets] = useState<{ id: string; nom: string }[]>([]);
  const [locationProjetId, setLocationProjetId] = useState("");
  const [locationDateDebut, setLocationDateDebut] = useState("");
  const [locationDateFin, setLocationDateFin] = useState("");
  const [locationTaux, setLocationTaux] = useState("");
  const [locationUnite, setLocationUnite] = useState<"heure" | "jour" | "semaine" | "mois">("jour");
  const [locationQuantite, setLocationQuantite] = useState("1");

  const charger = useCallback(async () => {
    const { data: userData } = await supabase.auth.getUser();
    const { data: profile } = await supabase
      .from("profiles")
      .select("organization_id")
      .eq("id", userData.user!.id)
      .single();
    if (profile) setOrgId(profile.organization_id);

    const [{ data: m }, { data: e }, { data: l }] = await Promise.all([
      supabase.from("machines").select("*").eq("id", params.id).single(),
      supabase.from("machine_maintenance").select("*").eq("machine_id", params.id).order("date_entretien", { ascending: false }),
      supabase.from("machine_rentals").select("*").eq("machine_id", params.id).order("date_debut", { ascending: false }),
    ]);
    setMachine(m as Machine);
    setEntretiens((e as MachineMaintenance[]) ?? []);
    setLocations((l as MachineRental[]) ?? []);

    const { data: p } = await supabase.from("projects").select("id, nom").order("created_at", { ascending: false });
    setProjets(p ?? []);
  }, [params.id]);

  useEffect(() => {
    charger();
  }, [charger]);

  async function changerStatut(statut: StatutMachine) {
    await supabase.from("machines").update({ statut }).eq("id", params.id);
    charger();
  }

  async function ajouterEntretien(e: React.FormEvent) {
    e.preventDefault();
    if (!entretienDesc.trim()) return;
    await supabase.from("machine_maintenance").insert({
      organization_id: orgId,
      machine_id: params.id,
      type: entretienType,
      description: entretienDesc,
      cout: parseFloat(entretienCout) || 0,
    });
    setEntretienDesc("");
    setEntretienCout("");
    charger();
  }

  async function louerAUnClient(e: React.FormEvent) {
    e.preventDefault();
    if (!locationDateDebut || !locationTaux) return;
    const total = (parseFloat(locationTaux) || 0) * (parseFloat(locationQuantite) || 1);
    await supabase.from("machine_rentals").insert({
      organization_id: orgId,
      type: "location_client",
      machine_id: params.id,
      project_id: locationProjetId || null,
      date_debut: locationDateDebut,
      date_fin: locationDateFin || null,
      taux: parseFloat(locationTaux) || 0,
      unite_taux: locationUnite,
      quantite: parseFloat(locationQuantite) || 1,
      montant_total: total,
    });
    await supabase.from("machines").update({ statut: "louee_a_client" }).eq("id", params.id);
    setLocationDateDebut("");
    setLocationDateFin("");
    setLocationTaux("");
    setLocationQuantite("1");
    charger();
  }

  if (!machine) return null;

  const totalEntretien = entretiens.reduce((sum, e) => sum + Number(e.cout), 0);
  const totalRevenuLocation = locations
    .filter((l) => l.type === "location_client")
    .reduce((sum, l) => sum + Number(l.montant_total), 0);

  return (
    <div className="max-w-3xl">
      <div className="flex items-start justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-2xl text-slate-100">{machine.nom}</h1>
          <p className="text-slate-500 text-sm mt-1">{machine.type}</p>
        </div>
        <select
          className="input !w-auto"
          value={machine.statut}
          onChange={(e) => changerStatut(e.target.value as StatutMachine)}
        >
          {Object.entries(STATUT_MACHINE_LABELS).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </div>

      <div className="grid sm:grid-cols-2 gap-4 mb-6">
        <div className="card p-5">
          <p className="label">Coûts d&apos;entretien / réparation (total)</p>
          <p className="font-display text-2xl text-slate-100 mt-1">
            {totalEntretien.toLocaleString("fr-CA", { style: "currency", currency: "CAD" })}
          </p>
        </div>
        <div className="card p-5">
          <p className="label">Revenu de location à des clients (total)</p>
          <p className="font-display text-2xl text-emerald-400 mt-1">
            {totalRevenuLocation.toLocaleString("fr-CA", { style: "currency", currency: "CAD" })}
          </p>
        </div>
      </div>

      <div className="card p-5 mb-6">
        <h2 className="font-display text-lg text-slate-100 mb-4">Photos</h2>
        {orgId && <PhotoGallery entityType="machine" entityId={params.id} organizationId={orgId} />}
      </div>

      <div className="card p-5 mb-6">
        <h2 className="font-display text-lg text-slate-100 mb-4">Entretien / réparations</h2>

        <form onSubmit={ajouterEntretien} className="flex flex-wrap gap-2 mb-4">
          <select className="input max-w-[140px]" value={entretienType} onChange={(e) => setEntretienType(e.target.value as any)}>
            <option value="entretien">Entretien</option>
            <option value="reparation">Réparation</option>
            <option value="inspection">Inspection</option>
          </select>
          <input
            className="input flex-1 min-w-[180px]"
            placeholder="Description"
            value={entretienDesc}
            onChange={(e) => setEntretienDesc(e.target.value)}
          />
          <input
            type="number"
            step="0.01"
            className="input max-w-[120px]"
            placeholder="Coût $"
            value={entretienCout}
            onChange={(e) => setEntretienCout(e.target.value)}
          />
          <button type="submit" className="btn-secondary shrink-0">Ajouter</button>
        </form>

        {entretiens.length === 0 ? (
          <p className="text-sm text-slate-600">Aucun entretien enregistré.</p>
        ) : (
          <div className="divide-y divide-slate-800">
            {entretiens.map((e) => (
              <div key={e.id} className="flex items-center justify-between py-2 text-sm">
                <div>
                  <p className="text-slate-200">{e.description}</p>
                  <p className="text-xs text-slate-500">
                    {e.type} · {new Date(e.date_entretien).toLocaleDateString("fr-CA")}
                  </p>
                </div>
                <span className="text-slate-300">
                  {Number(e.cout).toLocaleString("fr-CA", { style: "currency", currency: "CAD" })}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="card p-5">
        <h2 className="font-display text-lg text-slate-100 mb-4">Louer cette machine à un client</h2>
        <form onSubmit={louerAUnClient} className="grid sm:grid-cols-2 gap-3 mb-2">
          <div>
            <label className="label">Projet</label>
            <select className="input" value={locationProjetId} onChange={(e) => setLocationProjetId(e.target.value)}>
              <option value="">— Aucun —</option>
              {projets.map((p) => (
                <option key={p.id} value={p.id}>{p.nom}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Début</label>
              <input type="date" className="input" value={locationDateDebut} onChange={(e) => setLocationDateDebut(e.target.value)} />
            </div>
            <div>
              <label className="label">Fin</label>
              <input type="date" className="input" value={locationDateFin} onChange={(e) => setLocationDateFin(e.target.value)} />
            </div>
          </div>
          <div className="flex gap-2">
            <div className="flex-1">
              <label className="label">Taux ($)</label>
              <input type="number" step="0.01" className="input" value={locationTaux} onChange={(e) => setLocationTaux(e.target.value)} />
            </div>
            <div>
              <label className="label">Par</label>
              <select className="input" value={locationUnite} onChange={(e) => setLocationUnite(e.target.value as any)}>
                <option value="heure">Heure</option>
                <option value="jour">Jour</option>
                <option value="semaine">Semaine</option>
                <option value="mois">Mois</option>
              </select>
            </div>
            <div>
              <label className="label">Quantité</label>
              <input type="number" step="0.5" className="input max-w-[80px]" value={locationQuantite} onChange={(e) => setLocationQuantite(e.target.value)} />
            </div>
          </div>
          <div className="flex items-end">
            <button type="submit" className="btn-secondary w-full">Enregistrer la location</button>
          </div>
        </form>
      </div>

      <div className="card p-5 mt-6">
        <h2 className="font-display text-lg text-slate-100 mb-4">Historique de location</h2>
        {locations.length === 0 ? (
          <p className="text-sm text-slate-600">Aucune location enregistrée pour cette machine.</p>
        ) : (
          <div className="divide-y divide-slate-800">
            {locations.map((l) => (
              <div key={l.id} className="flex items-center justify-between py-2 text-sm">
                <div>
                  <p className="text-slate-200">
                    {l.type === "location_client" ? "Louée à un client" : "Louée d'un fournisseur"}
                  </p>
                  <p className="text-xs text-slate-500">
                    {new Date(l.date_debut).toLocaleDateString("fr-CA")}
                    {l.date_fin && ` → ${new Date(l.date_fin).toLocaleDateString("fr-CA")}`}
                  </p>
                </div>
                <span className={l.type === "location_client" ? "text-emerald-400" : "text-slate-300"}>
                  {Number(l.montant_total).toLocaleString("fr-CA", { style: "currency", currency: "CAD" })}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
