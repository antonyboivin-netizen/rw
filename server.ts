"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function NouvelleMachinePage() {
  const router = useRouter();
  const supabase = createClient();

  const [nom, setNom] = useState("");
  const [type, setType] = useState("");
  const [numeroSerie, setNumeroSerie] = useState("");
  const [annee, setAnnee] = useState("");
  const [tauxHoraireInterne, setTauxHoraireInterne] = useState("");
  const [tauxLocationJour, setTauxLocationJour] = useState("");
  const [tauxLocationHeure, setTauxLocationHeure] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const { data: userData } = await supabase.auth.getUser();
    const { data: profile } = await supabase
      .from("profiles")
      .select("organization_id")
      .eq("id", userData.user!.id)
      .single();

    if (!profile) {
      setError("Profil introuvable.");
      setLoading(false);
      return;
    }

    const { data: machine, error: insertError } = await supabase
      .from("machines")
      .insert({
        organization_id: profile.organization_id,
        nom,
        type: type || null,
        numero_serie: numeroSerie || null,
        annee: annee ? parseInt(annee) : null,
        taux_horaire_interne: parseFloat(tauxHoraireInterne) || 0,
        taux_location_client_jour: parseFloat(tauxLocationJour) || 0,
        taux_location_client_heure: parseFloat(tauxLocationHeure) || 0,
      })
      .select("id")
      .single();

    setLoading(false);

    if (insertError || !machine) {
      setError(insertError?.message ?? "Erreur.");
      return;
    }

    router.push(`/machines/${machine.id}`);
  }

  return (
    <div className="max-w-xl">
      <h1 className="font-display text-2xl text-slate-100 mb-6">Nouvelle machine</h1>

      <form onSubmit={handleSubmit} className="card p-6 space-y-4">
        <div>
          <label className="label">Nom</label>
          <input required className="input" value={nom} onChange={(e) => setNom(e.target.value)} placeholder="Pelle mécanique CAT 305" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Type</label>
            <input className="input" value={type} onChange={(e) => setType(e.target.value)} placeholder="Excavatrice" />
          </div>
          <div>
            <label className="label">Année</label>
            <input type="number" className="input" value={annee} onChange={(e) => setAnnee(e.target.value)} />
          </div>
        </div>
        <div>
          <label className="label">Numéro de série</label>
          <input className="input" value={numeroSerie} onChange={(e) => setNumeroSerie(e.target.value)} />
        </div>
        <div className="border-t border-slate-800 pt-4">
          <p className="label mb-3">Taux</p>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="label">Coût interne / h</label>
              <input type="number" step="0.01" className="input" value={tauxHoraireInterne} onChange={(e) => setTauxHoraireInterne(e.target.value)} />
            </div>
            <div>
              <label className="label">Location client / h</label>
              <input type="number" step="0.01" className="input" value={tauxLocationHeure} onChange={(e) => setTauxLocationHeure(e.target.value)} />
            </div>
            <div>
              <label className="label">Location client / jour</label>
              <input type="number" step="0.01" className="input" value={tauxLocationJour} onChange={(e) => setTauxLocationJour(e.target.value)} />
            </div>
          </div>
        </div>

        {error && (
          <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/30 rounded px-3 py-2">
            {error}
          </p>
        )}

        <div className="flex gap-3">
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? "Création..." : "Ajouter la machine"}
          </button>
          <button type="button" onClick={() => router.back()} className="btn-secondary">
            Annuler
          </button>
        </div>
      </form>
    </div>
  );
}
