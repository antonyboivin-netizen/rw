import Link from "next/link";

const FEATURES = [
  {
    titre: "Soumissions chiffrées au tonnage",
    texte:
      "Entrez longueur, largeur et épaisseur — le tonnage et le prix se calculent seuls, matériau par matériau.",
  },
  {
    titre: "Listes de prix par emplacement",
    texte:
      "Un prix de pierre 0-3/4 à Lévis, un autre à Québec. Gérez autant d'emplacements que vous avez de carrières ou de succursales.",
  },
  {
    titre: "4 rôles, un seul système",
    texte:
      "Admin, gestionnaire, représentant, employé : chacun voit et modifie exactement ce qu'il doit.",
  },
  {
    titre: "Votre image, pas la nôtre",
    texte:
      "Logo, couleur de marque et numérotation de soumissions personnalisés — vos clients ne voient que vous.",
  },
];

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-slate-950">
      <header className="max-w-6xl mx-auto flex items-center justify-between px-6 py-6">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded bg-amber-500 flex items-center justify-center font-display font-bold text-slate-950">
            C
          </div>
          <span className="font-display font-semibold text-lg text-slate-100">
            ChantierPro
          </span>
        </div>
        <nav className="flex items-center gap-4">
          <Link href="/login" className="text-sm text-slate-300 hover:text-slate-100">
            Connexion
          </Link>
          <Link href="/signup" className="btn-primary text-sm">
            Créer mon entreprise
          </Link>
        </nav>
      </header>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 pt-16 pb-20 grid md:grid-cols-2 gap-12 items-center">
        <div>
          <span className="badge bg-amber-500/10 text-amber-400 border border-amber-500/30">
            Fait pour les entrepreneurs en agrégats
          </span>
          <h1 className="font-display text-4xl md:text-5xl font-semibold text-slate-100 mt-5 leading-[1.08]">
            De la longueur d&apos;un chantier à une soumission signée —
            <span className="text-amber-500"> en une page.</span>
          </h1>
          <p className="text-slate-400 mt-5 text-lg leading-relaxed">
            ChantierPro rassemble vos projets, vos soumissions et votre liste de prix
            d&apos;agrégats dans un seul outil, sur mobile comme sur ordinateur —
            à l&apos;image de votre entreprise.
          </p>
          <div className="flex flex-wrap gap-3 mt-8">
            <Link href="/signup" className="btn-primary">
              Essayer gratuitement
            </Link>
            <Link href="/login" className="btn-secondary">
              J&apos;ai déjà un compte
            </Link>
          </div>
          <p className="text-xs text-slate-500 mt-4">
            Aucune carte de crédit requise pour l&apos;essai.
          </p>
        </div>

        {/* Signature element: mini live tonnage calculator preview */}
        <div className="card p-6">
          <p className="label">Aperçu — calculateur de tonnage</p>
          <div className="grid grid-cols-3 gap-3 mt-3">
            <div>
              <p className="text-[11px] text-slate-500 mb-1">Longueur (m)</p>
              <div className="input !bg-slate-900">20</div>
            </div>
            <div>
              <p className="text-[11px] text-slate-500 mb-1">Largeur (m)</p>
              <div className="input !bg-slate-900">4</div>
            </div>
            <div>
              <p className="text-[11px] text-slate-500 mb-1">Épaisseur (cm)</p>
              <div className="input !bg-slate-900">15</div>
            </div>
          </div>
          <div className="mt-5 border-t border-slate-700 pt-5 space-y-2 text-sm">
            <div className="flex justify-between text-slate-400">
              <span>Matériau</span>
              <span className="text-slate-200">Pierre 0-3/4 — Lévis</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Volume</span>
              <span className="text-slate-200">12,00 m³</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Tonnage (densité 1,6)</span>
              <span className="text-slate-200">19,20 t</span>
            </div>
            <div className="flex justify-between font-semibold text-base pt-2 border-t border-slate-700">
              <span className="text-slate-300">Sous-total</span>
              <span className="text-amber-400">19,20 t × 24,50 $ = 470,40 $</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-6 pb-20">
        <div className="grid md:grid-cols-2 gap-5">
          {FEATURES.map((f, i) => (
            <div key={f.titre} className="card p-6">
              <span className="font-mono text-xs text-amber-500">
                0{i + 1}
              </span>
              <h3 className="font-display text-lg text-slate-100 mt-2">
                {f.titre}
              </h3>
              <p className="text-slate-400 text-sm mt-2 leading-relaxed">
                {f.texte}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 pb-24">
        <div className="card p-10 text-center bg-gradient-to-br from-slate-900 to-slate-800">
          <h2 className="font-display text-2xl text-slate-100">
            Prêt à sortir les soumissions du calepin ?
          </h2>
          <p className="text-slate-400 mt-2">
            Créez le compte de votre entreprise en moins de deux minutes.
          </p>
          <Link href="/signup" className="btn-primary inline-block mt-6">
            Créer mon entreprise
          </Link>
        </div>
      </section>

      <footer className="max-w-6xl mx-auto px-6 py-8 text-xs text-slate-600 flex justify-between">
        <span>© {new Date().getFullYear()} ChantierPro</span>
        <span>Fait au Québec</span>
      </footer>
    </main>
  );
}
