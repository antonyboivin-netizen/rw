"use client";

import {
  calculerDepuisDimensions,
  calculerSurface,
  calculerSousTotalUnite,
  PI_PAR_METRE,
} from "@/lib/tonnage";
import type { Material } from "@/lib/types";
import { CATEGORIE_TYPE_CALCUL } from "@/lib/types";

export interface LigneSoumission {
  cle: string;
  materialId: string;
  description: string;
  mode: "dimensions" | "manuel";
  // tonnage (agrégat / asphalte)
  longueurM: string;
  largeurM: string;
  epaisseurCm: string;
  tonnageManuel: string;
  // surface (pavé)
  superficieManuelle: string;
  // linéaire (bordure / insertion de pavé)
  longueurLineaire: string;
  uniteLineaire: "pi" | "m";
  prixUnitaire: string;
}

export function nouvelleLigne(): LigneSoumission {
  return {
    cle: Math.random().toString(36).slice(2),
    materialId: "",
    description: "",
    mode: "dimensions",
    longueurM: "",
    largeurM: "",
    epaisseurCm: "",
    tonnageManuel: "",
    superficieManuelle: "",
    longueurLineaire: "",
    uniteLineaire: "pi",
    prixUnitaire: "",
  };
}

export function calculerLigne(ligne: LigneSoumission, materiaux: Material[]) {
  const materiau = materiaux.find((m) => m.id === ligne.materialId);
  const typeCalcul = materiau ? CATEGORIE_TYPE_CALCUL[materiau.categorie] : "tonnage";
  const densite = materiau?.densite_t_par_m3 ?? 1.5;
  const prixUnitaire = parseFloat(ligne.prixUnitaire) || 0;

  if (typeCalcul === "surface") {
    const superficie =
      ligne.mode === "dimensions"
        ? calculerSurface(parseFloat(ligne.longueurM) || 0, parseFloat(ligne.largeurM) || 0)
        : parseFloat(ligne.superficieManuelle) || 0;
    return {
      typeCalcul,
      volumeM3: 0,
      tonnage: 0,
      superficieM2: superficie,
      longueurLineaire: 0,
      quantite: superficie,
      uniteQuantite: "m²",
      sousTotal: calculerSousTotalUnite(superficie, prixUnitaire),
      densite,
    };
  }

  if (typeCalcul === "lineaire") {
    const longueur = parseFloat(ligne.longueurLineaire) || 0;
    return {
      typeCalcul,
      volumeM3: 0,
      tonnage: 0,
      superficieM2: 0,
      longueurLineaire: longueur,
      quantite: longueur,
      uniteQuantite: ligne.uniteLineaire === "pi" ? "pi lin." : "m lin.",
      sousTotal: calculerSousTotalUnite(longueur, prixUnitaire),
      densite,
    };
  }

  // tonnage (agrégat, asphalte)
  let volumeM3 = 0;
  let tonnage = 0;
  if (ligne.mode === "dimensions") {
    const r = calculerDepuisDimensions({
      longueurM: parseFloat(ligne.longueurM) || 0,
      largeurM: parseFloat(ligne.largeurM) || 0,
      epaisseurCm: parseFloat(ligne.epaisseurCm) || 0,
      densiteTparM3: densite,
    });
    volumeM3 = r.volumeM3;
    tonnage = r.tonnage;
  } else {
    tonnage = parseFloat(ligne.tonnageManuel) || 0;
  }

  return {
    typeCalcul,
    volumeM3,
    tonnage,
    superficieM2: 0,
    longueurLineaire: 0,
    quantite: tonnage,
    uniteQuantite: "t",
    sousTotal: calculerSousTotalUnite(tonnage, prixUnitaire),
    densite,
  };
}

export default function TonnageCalculatorRow({
  ligne,
  materiaux,
  onChange,
  onRemove,
}: {
  ligne: LigneSoumission;
  materiaux: Material[];
  onChange: (ligne: LigneSoumission) => void;
  onRemove: () => void;
}) {
  const materiau = materiaux.find((m) => m.id === ligne.materialId);
  const typeCalcul = materiau ? CATEGORIE_TYPE_CALCUL[materiau.categorie] : "tonnage";
  const calc = calculerLigne(ligne, materiaux);

  function set<K extends keyof LigneSoumission>(key: K, value: LigneSoumission[K]) {
    onChange({ ...ligne, [key]: value });
  }

  return (
    <div className="card p-4 space-y-3">
      <div className="flex items-start gap-3">
        <div className="flex-1 grid sm:grid-cols-2 gap-3">
          <div>
            <label className="label">Matériau / ouvrage</label>
            <select
              className="input"
              value={ligne.materialId}
              onChange={(e) => set("materialId", e.target.value)}
            >
              <option value="">— Choisir —</option>
              {materiaux.map((m) => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Description (optionnel)</label>
            <input
              className="input"
              value={ligne.description}
              onChange={(e) => set("description", e.target.value)}
              placeholder="Entrée, fond de cour, pourtour patio..."
            />
          </div>
        </div>
        <button
          type="button"
          onClick={onRemove}
          className="text-slate-500 hover:text-red-400 text-sm mt-6 shrink-0"
        >
          Retirer
        </button>
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => set("mode", "dimensions")}
          className={`text-xs px-3 py-1.5 rounded-full border ${
            ligne.mode === "dimensions"
              ? "bg-org/15 text-org border-org/40"
              : "border-slate-700 text-slate-400"
          }`}
        >
          {typeCalcul === "lineaire" ? "Mesurer" : "Par dimensions"}
        </button>
        <button
          type="button"
          onClick={() => set("mode", "manuel")}
          className={`text-xs px-3 py-1.5 rounded-full border ${
            ligne.mode === "manuel"
              ? "bg-org/15 text-org border-org/40"
              : "border-slate-700 text-slate-400"
          }`}
        >
          {typeCalcul === "tonnage" && "Tonnage manuel"}
          {typeCalcul === "surface" && "Superficie manuelle"}
          {typeCalcul === "lineaire" && "Longueur manuelle"}
        </button>
      </div>

      {/* ---------- TONNAGE (agrégat / asphalte) ---------- */}
      {typeCalcul === "tonnage" && ligne.mode === "dimensions" && (
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="label">Longueur (m)</label>
            <input type="number" step="0.01" className="input" value={ligne.longueurM} onChange={(e) => set("longueurM", e.target.value)} />
          </div>
          <div>
            <label className="label">Largeur (m)</label>
            <input type="number" step="0.01" className="input" value={ligne.largeurM} onChange={(e) => set("largeurM", e.target.value)} />
          </div>
          <div>
            <label className="label">Épaisseur (cm)</label>
            <input type="number" step="0.5" className="input" value={ligne.epaisseurCm} onChange={(e) => set("epaisseurCm", e.target.value)} />
          </div>
        </div>
      )}
      {typeCalcul === "tonnage" && ligne.mode === "manuel" && (
        <div>
          <label className="label">Tonnage (t)</label>
          <input type="number" step="0.01" className="input max-w-[160px]" value={ligne.tonnageManuel} onChange={(e) => set("tonnageManuel", e.target.value)} />
        </div>
      )}

      {/* ---------- SURFACE (pavé uni) ---------- */}
      {typeCalcul === "surface" && ligne.mode === "dimensions" && (
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Longueur (m)</label>
            <input type="number" step="0.01" className="input" value={ligne.longueurM} onChange={(e) => set("longueurM", e.target.value)} />
          </div>
          <div>
            <label className="label">Largeur (m)</label>
            <input type="number" step="0.01" className="input" value={ligne.largeurM} onChange={(e) => set("largeurM", e.target.value)} />
          </div>
        </div>
      )}
      {typeCalcul === "surface" && ligne.mode === "manuel" && (
        <div>
          <label className="label">Superficie (m²)</label>
          <input type="number" step="0.1" className="input max-w-[160px]" value={ligne.superficieManuelle} onChange={(e) => set("superficieManuelle", e.target.value)} />
        </div>
      )}

      {/* ---------- LINÉAIRE (bordure / insertion de pavé) ---------- */}
      {typeCalcul === "lineaire" && (
        <div className="flex gap-3 items-end">
          <div>
            <label className="label">Longueur</label>
            <input type="number" step="0.1" className="input max-w-[160px]" value={ligne.longueurLineaire} onChange={(e) => set("longueurLineaire", e.target.value)} />
          </div>
          <div className="flex gap-1 pb-1">
            <button
              type="button"
              onClick={() => set("uniteLineaire", "pi")}
              className={`text-xs px-3 py-1.5 rounded border ${ligne.uniteLineaire === "pi" ? "bg-org/15 text-org border-org/40" : "border-slate-700 text-slate-400"}`}
            >
              pi lin.
            </button>
            <button
              type="button"
              onClick={() => set("uniteLineaire", "m")}
              className={`text-xs px-3 py-1.5 rounded border ${ligne.uniteLineaire === "m" ? "bg-org/15 text-org border-org/40" : "border-slate-700 text-slate-400"}`}
            >
              m lin.
            </button>
          </div>
          {ligne.longueurLineaire && (
            <p className="text-xs text-slate-500 pb-2">
              ≈ {ligne.uniteLineaire === "pi"
                ? ((parseFloat(ligne.longueurLineaire) || 0) / PI_PAR_METRE).toFixed(2) + " m"
                : ((parseFloat(ligne.longueurLineaire) || 0) * PI_PAR_METRE).toFixed(2) + " pi"}
            </p>
          )}
        </div>
      )}

      <div>
        <label className="label">
          Prix par {calc.uniteQuantite === "t" ? "tonne" : calc.uniteQuantite === "m²" ? "m²" : calc.uniteQuantite} ($)
        </label>
        <input
          type="number"
          step="0.01"
          className="input max-w-[160px]"
          value={ligne.prixUnitaire}
          onChange={(e) => set("prixUnitaire", e.target.value)}
        />
      </div>

      <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm border-t border-slate-800 pt-3">
        {typeCalcul === "tonnage" && ligne.mode === "dimensions" && (
          <span className="text-slate-500">Volume : <span className="text-slate-200">{calc.volumeM3.toFixed(2)} m³</span></span>
        )}
        <span className="text-slate-500">
          Quantité : <span className="text-slate-200">{calc.quantite.toFixed(2)} {calc.uniteQuantite}</span>
        </span>
        <span className="text-slate-500 ml-auto">
          Sous-total :{" "}
          <span className="text-org font-semibold">
            {calc.sousTotal.toLocaleString("fr-CA", { style: "currency", currency: "CAD" })}
          </span>
        </span>
      </div>
    </div>
  );
}
