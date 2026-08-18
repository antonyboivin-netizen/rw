import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireSession } from "@/lib/getSession";
import { STATUT_MACHINE_LABELS, type StatutMachine } from "@/lib/types";
import LocationFournisseurForm from "@/components/LocationFournisseurForm";

const STATUT_COLORS: Record<StatutMachine, string> = {
  disponible: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
  en_utilisation: "bg-blue-500/10 text-blue-400 border-blue-500/30",
  en_reparation: "bg-red-500/10 text-red-400 border-red-500/30",
  louee_a_client: "bg-amber-500/10 text-amber-400 border-amber-500/30",
};

export default async function MachinesPage() {
  await requireSession();
  const supabase = createClient();

  const { data: machines } = await supabase.from("machines").select("*").order("nom");

  const { data: entretiens } = await supabase
    .from("machine_maintenance")
    .select("machine_id, cout");
  const { data: locations } = await supabase
    .from("machine_rentals")
    .select("machine_id, type, montant_total");

  const coutEntretienParMachine: Record<string, number> = {};
  entretiens?.forEach((e) => {
    coutEntretienParMachine[e.machine_id] = (coutEntretienParMachine[e.machine_id] ?? 0) + Number(e.cout);
  });

  const revenuLocationParMachine: Record<string, number> = {};
  const coutLocationFournisseur = locations
    ?.filter((l) => l.type === "location_fournisseur")
    .reduce((sum, l) => sum + Number(l.montant_total), 0) ?? 0;
  locations
    ?.filter((l) => l.type === "location_client" && l.machine_id)
    .forEach((l) => {
      revenuLocationParMachine[l.machine_id!] =
        (revenuLocationParMachine[l.machine_id!] ?? 0) + Number(l.montant_total);
    });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-2xl text-slate-100">Machines</h1>
        <Link href="/machines/nouvelle" className="btn-primary text-sm">
          + Machine
        </Link>
      </div>

      <LocationFournisseurForm />

      {coutLocationFournisseur > 0 && (
        <div className="card p-4 mb-6 flex items-center justify-between">
          <p className="text-sm text-slate-400">Total location de machines chez des fournisseurs (dépense)</p>
          <p className="text-org font-semibold">
            {coutLocationFournisseur.toLocaleString("fr-CA", { style: "currency", currency: "CAD" })}
          </p>
        </div>
      )}

      {!machines || machines.length === 0 ? (
        <div className="card p-10 text-center">
          <p className="text-slate-400">Aucune machine enregistrée.</p>
          <Link href="/machines/nouvelle" className="text-org hover:underline text-sm mt-2 inline-block">
            Ajouter votre première machine
          </Link>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {machines.map((m) => (
            <Link key={m.id} href={`/machines/${m.id}`} className="card p-5 hover:border-slate-600 transition-colors">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-display text-slate-100">{m.nom}</h3>
                <span className={`badge border shrink-0 ${STATUT_COLORS[m.statut as StatutMachine]}`}>
                  {STATUT_MACHINE_LABELS[m.statut as StatutMachine]}
                </span>
              </div>
              {m.type && <p className="text-sm text-slate-400 mt-1">{m.type}</p>}
              <div className="mt-3 pt-3 border-t border-slate-800 space-y-1 text-xs">
                <div className="flex justify-between text-slate-500">
                  <span>Entretien / réparations</span>
                  <span className="text-slate-300">
                    {(coutEntretienParMachine[m.id] ?? 0).toLocaleString("fr-CA", { style: "currency", currency: "CAD" })}
                  </span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Revenu de location</span>
                  <span className="text-emerald-400">
                    {(revenuLocationParMachine[m.id] ?? 0).toLocaleString("fr-CA", { style: "currency", currency: "CAD" })}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
