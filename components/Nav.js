"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import { useProfile } from "@/contexts/ProfileContext";

const baseLinks = [
  { href: "/", label: "Today" },
  { href: "/transactions", label: "Transactions" },
  { href: "/customers", label: "Credit Customers" },
];

export default function Nav() {
  const pathname = usePathname();
  const { profile } = useProfile();
  const links = profile?.is_admin
    ? [...baseLinks, { href: "/admin", label: "Admin Dashboard" }]
    : baseLinks;

  return (
    <header className="bg-paper sticky top-0 z-10">
      <div className="max-w-5xl mx-auto px-4 pt-5 pb-3 flex items-center justify-between">
        <div>
          <p className="text-[11px] tracking-[0.2em] uppercase text-teal-dark font-medium">
            Cloth Ledger
          </p>
          <h1 className="font-display text-2xl leading-tight">Daily Book</h1>
        </div>
        <button
          onClick={() => supabase.auth.signOut()}
          className="text-xs text-ink/50 hover:text-rust transition-colors"
        >
          Sign out
        </button>
      </div>
      <nav className="max-w-5xl mx-auto px-4 flex gap-6 text-sm">
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className={`pb-3 border-b-2 transition-colors ${
              pathname === l.href
                ? "border-teal text-teal-dark font-medium"
                : "border-transparent text-ink/60 hover:text-ink"
            }`}
          >
            {l.label}
          </Link>
        ))}
      </nav>
      <hr className="stitch" />
    </header>
  );
}
