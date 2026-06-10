"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Calculator, BarChart3 } from "lucide-react";

const links = [
  { href: "/", label: "Portal", icon: Home, exact: true },
  { href: "/estimator", label: "Property Value Estimator", icon: Calculator },
  { href: "/market", label: "Market Analysis", icon: BarChart3 },
];

export function AppNav() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-white/80 backdrop-blur">
      <nav
        aria-label="Primary"
        className="mx-auto flex max-w-6xl items-center gap-1 px-4 py-3"
      >
        <Link href="/" className="mr-4 flex items-center gap-2 font-semibold">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-[var(--primary)] text-white">
            H
          </span>
          <span className="hidden sm:inline">Housing Portal</span>
        </Link>

        <div className="flex items-center gap-1">
          {links.slice(1).map(({ href, label, icon: Icon }) => {
            const active = pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-indigo-50 text-[var(--primary)]"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <Icon size={16} aria-hidden />
                <span className="hidden md:inline">{label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
