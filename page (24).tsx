import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireSession } from "@/lib/getSession";
import { STATUT_PROJET_LABELS, STATUT_SOUMISSION_LABELS } from "@/lib/types";
import PhotoGallery from "@/components/PhotoGallery";

export default async function ProjetDetailPage({ params }: { params: { id: string } }) {
  const { organization } = await requireSession();
  const supabase = createClient();

  const { data: projet } = await supabase
    .from("projects")
    .select("*, clients(nom, telephone, courriel), profiles!projects_representant_id_fkey(full_name)")
    .eq("id", params.id)
    .single();

  if (!projet) notFound();

  const { data: soumissions } = await supabase
    .from("submissions")
    .select("id, numero, statut, total, created_at")
    .eq("project_id", params.id)
    .order("created_at", { ascending: false });

  return (
    <div>
      <div className="flex items-start justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-2xl text-slate-100">{projet.nom}</h1>
          <p className="text-slate-500 text-sm mt-1">
            {STATUT_PROJET_LABELS[projet.statut as keyof typeof STATUT_PROJET_LABELS]}
          </p>
        </div>
        <Link href={`/soumissions/nouvelle?projet=${projet.id}`} className="btn-primary text-sm shrink-0">
          + Soumission
        </Link>
      </div>

      <div className="grid md:grid-cols-3 gap-4 mb-6">
        <div className="card p-5 md:col-span-2">
          <p className="label mb-2">Détails</p>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-slate-500">Client</dt>
              <dd className="text-slate-200">{projet.clients?.nom ?? "—"}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Adresse du chantier</dt>
              <dd className="text-slate-200 text-right">{projet.adresse_chantier ?? "—"}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Représentant</dt>
              <dd className="text-slate-200">{projet.profiles?.full_name ?? "—"}</dd>
            </div>
          </dl>
          {projet.notes && (
            <>
              <p className="label mt-4 mb-1">Notes</p>
              <p className="text-sm text-slate-300 whitespace-pre-wrap">{projet.notes}</p>
            </>
          )}
        </div>
        <div className="card p-5">
          <p className="label mb-2">Contact client</p>
          <p className="text-sm text-slate-300">{projet.clients?.telephone ?? "Aucun téléphone"}</p>
          <p className="text-sm text-slate-300">{projet.clients?.courriel ?? "Aucun courriel"}</p>
        </div>
      </div>

      <div className="card p-5 mb-6">
        <h2 className="font-display text-lg text-slate-100 mb-4">Photos du chantier</h2>
        <PhotoGallery entityType="projet" entityId={params.id} organizationId={organization.id} />
      </div>

      <div className="card p-5">
        <h2 className="font-display text-lg text-slate-100 mb-4">Soumissions du projet</h2>
        {!soumissions || soumissions.length === 0 ? (
          <p className="text-slate-500 text-sm py-6 text-center">Aucune soumission liée.</p>
        ) : (
          <div className="divide-y divide-slate-800">
            {soumissions.map((s) => (
              <Link
                key={s.id}
                href={`/soumissions/${s.id}`}
                className="flex items-center justify-between py-3 hover:bg-slate-800/30 -mx-2 px-2 rounded"
              >
                <span className="text-sm text-slate-200">{s.numero}</span>
                <div className="text-right">
                  <p className="text-sm text-slate-200">
                    {Number(s.total).toLocaleString("fr-CA", { style: "currency", currency: "CAD" })}
                  </p>
                  <span className="text-xs text-slate-500">
                    {STATUT_SOUMISSION_LABELS[s.statut as keyof typeof STATUT_SOUMISSION_LABELS]}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
