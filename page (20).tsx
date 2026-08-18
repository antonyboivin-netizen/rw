"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export default function SignupPage() {
  const router = useRouter();
  const supabase = createClient();
  const [orgName, setOrgName] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
    });

    if (signUpError || !signUpData.user) {
      setLoading(false);
      setError(signUpError?.message ?? "Impossible de créer le compte.");
      return;
    }

    const slug = `${slugify(orgName)}-${Math.random().toString(36).slice(2, 6)}`;

    const { error: rpcError } = await supabase.rpc("create_organization_and_admin", {
      org_name: orgName,
      org_slug: slug,
      admin_full_name: fullName,
      admin_email: email,
    });

    setLoading(false);

    if (rpcError) {
      setError(
        "Compte créé mais la configuration de l'entreprise a échoué : " +
          rpcError.message
      );
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  return (
    <main className="min-h-screen bg-slate-950 flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm">
        <div className="flex items-center gap-2 justify-center mb-8">
          <div className="w-8 h-8 rounded bg-amber-500 flex items-center justify-center font-display font-bold text-slate-950">
            C
          </div>
          <span className="font-display font-semibold text-lg text-slate-100">
            ChantierPro
          </span>
        </div>

        <div className="card p-7">
          <h1 className="font-display text-xl text-slate-100 mb-1">
            Créer votre entreprise
          </h1>
          <p className="text-slate-500 text-sm mb-6">
            Vous serez administrateur de votre espace ChantierPro.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Nom de l&apos;entreprise</label>
              <input
                required
                className="input"
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
                placeholder="Excavation Tremblay inc."
              />
            </div>
            <div>
              <label className="label">Votre nom complet</label>
              <input
                required
                className="input"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Marc Tremblay"
              />
            </div>
            <div>
              <label className="label">Courriel</label>
              <input
                type="email"
                required
                className="input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="vous@entreprise.com"
              />
            </div>
            <div>
              <label className="label">Mot de passe</label>
              <input
                type="password"
                required
                minLength={6}
                className="input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Au moins 6 caractères"
              />
            </div>

            {error && (
              <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/30 rounded px-3 py-2">
                {error}
              </p>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? "Création..." : "Créer mon entreprise"}
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-slate-500 mt-5">
          Déjà un compte ?{" "}
          <Link href="/login" className="text-amber-500 hover:underline">
            Se connecter
          </Link>
        </p>
      </div>
    </main>
  );
}
