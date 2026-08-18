"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function NouveauProjetPage() {
  const router = useRouter();
  const supabase = createClient();

  const [nom, setNom] = useState("");
  const [clientNom, setClientNom] = useState("");
  const [adresse, setAdresse] = useState("");
  const [representants, setRepresentants] = useState<{ id: string; full_name: string }[]>([]);
  const [representantId, setRepresentantId] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    supabase
      .from("profiles")
      .select("id, full_name")
      .in("role", ["representant", "gestionnaire", "admin"])
      .then(({ data }) => setRepresentants(data ?? []));
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const { data: userData } = await supabase.auth.getUser();
    const { data: profile } = await supabase
      .from("profiles")
      .select("organization_id, id")
      .eq("id", userData.user!.id)
      .single();

    if (!profile) {
      setError("Profil introuvable.");
      setLoading(false);
      return;
    }

    let clientId: string | null = null;
    if (clientNom.trim()) {
      const { data: newClient, error: clientErr } = await supabase
        .from("clients")
        .insert({ organization_id: profile.organization_id, nom: clientNom.trim() })
        .select("id")
        .single();
      if (clientErr) {
        setError(clientErr.message);
        setLoading(false);
        return;
      }
      clientId = newClient.id;
    }

    const { data: projet, error: projErr } = await supabase
      .from("projects")
      .insert({
        organization_id: profile.organization_id,
        nom,
        client_id: clientId,
        adresse_chantier: adresse || null,
        representant_id: representantId || null,
        notes: notes || null,
        created_by: profile.id,
      })
      .select("id")
      .single();

    setLoading(false);

    if (projErr) {
      setError(projErr.message);
      return;
    }

    router.push(`/projets/${projet.id}`);
  }

  return (
    <div className="max-w-xl">
      <h1 className="font-display text-2xl text-slate-100 mb-6">Nouveau projet</h1>

      <form onSubmit={handleSubmit} className="card p-6 space-y-4">
        <div>
          <label className="label">Nom du projet</label>
          <input required className="input" value={nom} onChange={(e) => setNom(e.target.value)} placeholder="Réfection entrée — rue des Érables" />
        </div>
        <div>
          <label className="label">Client</label>
          <input className="input" value={clientNom} onChange={(e) => setClientNom(e.target.value)} placeholder="Nom du client" />
        </div>
        <div>
          <label className="label">Adresse du chantier</label>
          <input className="input" value={adresse} onChange={(e) => setAdresse(e.target.value)} placeholder="123 rue Principale, Lévis" />
        </div>
        <div>
          <label className="label">Représentant assigné</label>
          <select className="input" value={representantId} onChange={(e) => setRepresentantId(e.target.value)}>
            <option value="">— Aucun —</option>
            {representants.map((r) => (
              <option key={r.id} value={r.id}>{r.full_name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Notes</label>
          <textarea className="input" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
        </div>

        {error && (
          <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/30 rounded px-3 py-2">
            {error}
          </p>
        )}

        <div className="flex gap-3">
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? "Création..." : "Créer le projet"}
          </button>
          <button type="button" onClick={() => router.back()} className="btn-secondary">
            Annuler
          </button>
        </div>
      </form>
    </div>
  );
}
