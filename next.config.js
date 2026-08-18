import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireSession } from "@/lib/getSession";
import { STATUT_FACTURE_LABELS, type StatutFacture } from "@/lib/types";

const STATUT_COLORS: Record<StatutFacture, string> = {
  brouillon: "bg-slate-500/10 text-slate-400 border-slate-500/30",
  envoyee: "bg-blue-500/10 text-blue-400 border-blue-500/30",
  payee: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
  en_retard: "bg-red-500/10 text-red-400 border-red-500/30",
  annulee: "bg-slate-600/10 text-slate-500 border-slate-600/30",
};

export default async function FacturesPage() {
  await requireSession();
  const supabase = createClient();

  const { data: factures } = await supabase
    .from("invoices")
    .select("id, numero, statut, total, date_emission, date_echeance, clients(nom), projects(nom)")
    .order("created_at", { ascending: false });

  const totalImpaye =
    factures
      ?.filter((f) => f.statut === "envoyee" || f.statut === "en_retard")
      .reduce((sum, f) => sum + Number(f.total), 0) ?? 0;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-2xl text-slate-100">Factures</h1>
        <Link href="/factures/nouvelle" className="btn-primary text-sm">
          + Nouvelle facture
        </Link>
      </div>

      {totalImpaye > 0 && (
        <div className="card p-4 mb-6 flex items-center justify-between">
          <p className="text-sm text-slate-400">Total impayé (envoyées + en retard)</p>
          <p className="text-org font-semibold">
            {totalImpaye.toLocaleString("fr-CA", { style: "currency", currency: "CAD" })}
          </p>
        </div>
      )}

      {!factures || factures.length === 0 ? (
        <div className="card p-10 text-center">
          <p className="text-slate-400">Aucune facture pour l&apos;instant.</p>
          <Link href="/factures/nouvelle" className="text-org hover:underline text-sm mt-2 inline-block">
            Créer la première
          </Link>
        </div>
      ) : (
        <div className="card divide-y divide-slate-800">
          {factures.map((f: any) => (
            <Link
              key={f.id}
              href={`/factures/${f.id}`}
              className="flex items-center justify-between px-5 py-4 hover:bg-slate-800/30"
            >
              <div>
                <p className="text-sm text-slate-200 font-medium">{f.numero}</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {f.clients?.nom ?? f.projects?.nom ?? "—"}
                </p>
              </div>
              <div className="text-right flex items-center gap-4">
                <span className={`badge border ${STATUT_COLORS[f.statut as StatutFacture]}`}>
                  {STATUT_FACTURE_LABELS[f.statut as StatutFacture]}
                </span>
                <p className="text-sm text-slate-200 w-24 text-right">
                  {Number(f.total).toLocaleString("fr-CA", { style: "currency", currency: "CAD" })}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
