"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { STATUT_FACTURE_LABELS, type StatutFacture } from "@/lib/types";

export default function StatutFactureSelect({ id, statut }: { id: string; statut: StatutFacture }) {
  const router = useRouter();
  const supabase = createClient();

  async function changer(nouveauStatut: StatutFacture) {
    await supabase.from("invoices").update({ statut: nouveauStatut }).eq("id", id);
    router.refresh();
  }

  return (
    <div className="flex items-center gap-2 print:hidden">
      <select className="input !w-auto" value={statut} onChange={(e) => changer(e.target.value as StatutFacture)}>
        {Object.entries(STATUT_FACTURE_LABELS).map(([value, label]) => (
          <option key={value} value={value}>{label}</option>
        ))}
      </select>
      <button onClick={() => window.print()} className="btn-secondary text-sm">
        Imprimer / PDF
      </button>
    </div>
  );
}
