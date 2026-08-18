import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireSession } from "@/lib/getSession";
import { STATUT_PROJET_LABELS } from "@/lib/types";

const STATUT_COLORS: Record<string, string> = {
  actif: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
  en_pause: "bg-amber-500/10 text-amber-400 border-amber-500/30",
  complete: "bg-slate-500/10 text-slate-400 border-slate-500/30",
  annule: "bg-red-500/10 text-red-400 border-red-500/30",
};

export default async function ProjetsPage() {
  await requireSession();
  const supabase = createClient();

  const { data: projets } = await supabase
    .from("projects")
    .select("id, nom, adresse_chantier, statut, created_at, clients(nom), profiles!projects_representant_id_fkey(full_name)")
    .order("created_at", { ascending: false });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-2xl text-slate-100">Projets</h1>
        <Link href="/projets/nouveau" className="btn-primary text-sm">
          + Nouveau projet
        </Link>
      </div>

      {!projets || projets.length === 0 ? (
        <div className="card p-10 text-center">
          <p className="text-slate-400">Aucun projet pour l&apos;instant.</p>
          <Link href="/projets/nouveau" className="text-org hover:underline text-sm mt-2 inline-block">
            Créer votre premier projet
          </Link>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {projets.map((p: any) => (
            <Link key={p.id} href={`/projets/${p.id}`} className="card p-5 hover:border-slate-600 transition-colors">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-display text-slate-100 leading-snug">{p.nom}</h3>
                <span className={`badge border shrink-0 ${STATUT_COLORS[p.statut]}`}>
                  {STATUT_PROJET_LABELS[p.statut as keyof typeof STATUT_PROJET_LABELS]}
                </span>
              </div>
              {p.clients?.nom && (
                <p className="text-sm text-slate-400 mt-2">{p.clients.nom}</p>
              )}
              {p.adresse_chantier && (
                <p className="text-xs text-slate-500 mt-1">{p.adresse_chantier}</p>
              )}
              {p.profiles?.full_name && (
                <p className="text-xs text-slate-600 mt-3">
                  Représentant : {p.profiles.full_name}
                </p>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
