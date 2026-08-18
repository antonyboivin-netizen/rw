"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { Organization, Profile, Role } from "@/lib/types";
import { ROLE_LABELS } from "@/lib/types";

interface NavItem {
  href: string;
  label: string;
  icon: string;
  roles: Role[];
}

const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Tableau de bord", icon: "▦", roles: ["admin", "gestionnaire", "representant", "employe"] },
  { href: "/projets", label: "Projets", icon: "◧", roles: ["admin", "gestionnaire", "representant", "employe"] },
  { href: "/rencontres", label: "Rencontres", icon: "◎", roles: ["admin", "gestionnaire", "representant"] },
  { href: "/soumissions", label: "Soumissions", icon: "▤", roles: ["admin", "gestionnaire", "representant", "employe"] },
  { href: "/factures", label: "Factures", icon: "▥", roles: ["admin", "gestionnaire"] },
  { href: "/machines", label: "Machines", icon: "⚒", roles: ["admin", "gestionnaire", "representant", "employe"] },
  { href: "/prix", label: "Liste de prix", icon: "$", roles: ["admin", "gestionnaire"] },
  { href: "/utilisateurs", label: "Utilisateurs", icon: "◍", roles: ["admin"] },
  { href: "/parametres", label: "Paramètres", icon: "⚙", roles: ["admin"] },
];

export default function Sidebar({
  profile,
  organization,
}: {
  profile: Profile;
  organization: Organization;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();

  const items = NAV_ITEMS.filter((item) => item.roles.includes(profile.role));

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden md:flex md:flex-col md:w-60 md:shrink-0 border-r border-slate-800 bg-slate-900/40 min-h-screen sticky top-0">
        <div className="px-5 py-6 flex items-center gap-2 border-b border-slate-800">
          {organization.logo_url ? (
            <img
              src={organization.logo_url}
              alt={organization.name}
              className="w-8 h-8 rounded object-cover"
            />
          ) : (
            <div className="w-8 h-8 rounded bg-org flex items-center justify-center font-display font-bold text-slate-950">
              {organization.name.charAt(0).toUpperCase()}
            </div>
          )}
          <span className="font-display font-semibold text-slate-100 truncate">
            {organization.name}
          </span>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {items.map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors ${
                  active
                    ? "bg-org/15 text-org font-medium"
                    : "text-slate-400 hover:text-slate-100 hover:bg-slate-800/60"
                }`}
              >
                <span className="w-4 text-center">{item.icon}</span>
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="px-3 py-4 border-t border-slate-800">
          <div className="px-3 py-2">
            <p className="text-sm text-slate-200 truncate">{profile.full_name}</p>
            <p className="text-xs text-slate-500">{ROLE_LABELS[profile.role]}</p>
          </div>
          <button
            onClick={handleLogout}
            className="w-full text-left px-3 py-2 rounded-md text-sm text-slate-400 hover:text-red-400 hover:bg-slate-800/60"
          >
            Déconnexion
          </button>
        </div>
      </aside>

      {/* Mobile top bar */}
      <div className="md:hidden flex items-center justify-between px-4 py-3 border-b border-slate-800 bg-slate-900/60 sticky top-0 z-10">
        <div className="flex items-center gap-2">
          {organization.logo_url ? (
            <img src={organization.logo_url} alt="" className="w-7 h-7 rounded object-cover" />
          ) : (
            <div className="w-7 h-7 rounded bg-org flex items-center justify-center font-display font-bold text-sm text-slate-950">
              {organization.name.charAt(0).toUpperCase()}
            </div>
          )}
          <span className="font-display font-semibold text-slate-100 text-sm truncate max-w-[160px]">
            {organization.name}
          </span>
        </div>
        <button onClick={handleLogout} className="text-xs text-slate-500">
          Déconnexion
        </button>
      </div>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-10 bg-slate-900/95 backdrop-blur border-t border-slate-800 flex justify-around py-2">
        {items.slice(0, 5).map((item) => {
          const active = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-0.5 px-2 py-1 text-[10px] ${
                active ? "text-org" : "text-slate-500"
              }`}
            >
              <span className="text-base leading-none">{item.icon}</span>
              {item.label.split(" ")[0]}
            </Link>
          );
        })}
      </nav>
      <div className="md:hidden h-16" />
    </>
  );
}
