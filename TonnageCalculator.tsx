"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function LocationFournisseurForm() {
  const router = useRouter();
  const supabase = createClient();
  const [projets, setProjets] = useState<{ id: string; nom: string }[]>([]);
  const [fournisseur, setFournisseur] = useState("");
  const [projetId, setProjetId] = useState("");
  const [dateDebut, setDateDebut] = useState("");
  const [dateFin, setDateFin] = useState("");
  const [taux, setTaux] = useState("");
  const [unite, setUnite] = useState<"heure" | "jour" | "semaine" | "mois">("jour");
  const [quantite, setQuantite] = useState("1");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (open) {
      supabase.from("projects").select("id, nom").order("created_at", { ascending: false }).then(({ data }) => setProjets(data ?? []));
    }
  }, [open]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!fournisseur.trim() || !dateDebut || !taux) return;

    const { data: userData } = await supabase.auth.getUser();
    const { data: profile } = await supabase
      .from("profiles")
      .select("organization_id")
      .eq("id", userData.user!.id)
      .single();
    if (!profile) return;

    const total = (parseFloat(taux) || 0) * (parseFloat(quantite) || 1);
    await supabase.from("machine_rentals").insert({
      organization_id: profile.organization_id,
      type: "location_fournisseur",
      fournisseur_nom: fournisseur,
      project_id: projetId || null,
      date_debut: dateDebut,
      date_fin: dateFin || null,
      taux: parseFloat(taux) || 0,
      unite_taux: unite,
      quantite: parseFloat(quantite) || 1,
      montant_total: total,
    });

    setFournisseur("");
    setDateDebut("");
    setDateFin("");
    setTaux("");
    setQuantite("1");
    setOpen(false);
    router.refresh();
  }

  if (!open) {
    return (
      <button onClick={() => setOpen(true)} className="btn-secondary text-sm mb-6">
        + Location d&apos;un fournisseur (dépense)
      </button>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="card p-5 mb-6 grid sm:grid-cols-2 gap-3">
      <div className="sm:col-span-2">
        <label className="label">Fournisseur</label>
        <input required className="input" value={fournisseur} onChange={(e) => setFournisseur(e.target.value)} placeholder="Location XYZ inc." />
      </div>
      <div>
        <label className="label">Projet</label>
        <select className="input" value={projetId} onChange={(e) => setProjetId(e.target.value)}>
          <option value="">— Aucun —</option>
          {projets.map((p) => (
            <option key={p.id} value={p.id}>{p.nom}</option>
          ))}
        </select>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">Début</label>
          <input required type="date" className="input" value={dateDebut} onChange={(e) => setDateDebut(e.target.value)} />
        </div>
        <div>
          <label className="label">Fin</label>
          <input type="date" className="input" value={dateFin} onChange={(e) => setDateFin(e.target.value)} />
        </div>
      </div>
      <div className="flex gap-2 sm:col-span-2">
        <div className="flex-1">
          <label className="label">Taux ($)</label>
          <input required type="number" step="0.01" className="input" value={taux} onChange={(e) => setTaux(e.target.value)} />
        </div>
        <div>
          <label className="label">Par</label>
          <select className="input" value={unite} onChange={(e) => setUnite(e.target.value as any)}>
            <option value="heure">Heure</option>
            <option value="jour">Jour</option>
            <option value="semaine">Semaine</option>
            <option value="mois">Mois</option>
          </select>
        </div>
        <div>
          <label className="label">Quantité</label>
          <input type="number" step="0.5" className="input max-w-[80px]" value={quantite} onChange={(e) => setQuantite(e.target.value)} />
        </div>
      </div>
      <div className="flex gap-2 sm:col-span-2">
        <button type="submit" className="btn-primary text-sm">Enregistrer</button>
        <button type="button" onClick={() => setOpen(false)} className="btn-secondary text-sm">Annuler</button>
      </div>
    </form>
  );
}
