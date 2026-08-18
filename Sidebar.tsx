"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { STATUT_SOUMISSION_LABELS, type Submission } from "@/lib/types";

export default function StatutSoumission({
  id,
  statut,
}: {
  id: string;
  statut: Submission["statut"];
}) {
  const router = useRouter();
  const supabase = createClient();

  async function changer(nouveauStatut: Submission["statut"]) {
    await supabase.from("submissions").update({ statut: nouveauStatut }).eq("id", id);
    router.refresh();
  }

  return (
    <div className="flex items-center gap-2 print:hidden">
      <select
        className="input !w-auto"
        value={statut}
        onChange={(e) => changer(e.target.value as Submission["statut"])}
      >
        {Object.entries(STATUT_SOUMISSION_LABELS).map(([value, label]) => (
          <option key={value} value={value}>{label}</option>
        ))}
      </select>
      <button onClick={() => window.print()} className="btn-secondary text-sm">
        Imprimer / PDF
      </button>
    </div>
  );
}
