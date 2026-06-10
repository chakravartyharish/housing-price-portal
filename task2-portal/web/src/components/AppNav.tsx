"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Calculator, BarChart3 } from "lucide-react";
import { cn } from "@/lib/utils";

const links = [
  { href: "/", label: "Portal", icon: Home, exact: true },
  { href: "/estimator", label: "Property Value Estimator", icon: Calculator },
  { href: "/market", label: "Market Analysis", icon: BarChart3 },
];

export function AppNav() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card/80 backdrop-blur supports-[backdrop-filter]:bg-card/70">
      <nav
        aria-label="Primary"
        className="mx-auto flex h-16 max-w-6xl items-center gap-1 px-4"
      >
        <Link
          href="/"
          className="mr-5 flex items-center gap-2.5 font-semibold tracking-tight"
        >
          <span className="grid size-9 place-items-center rounded-lg bg-primary text-primary-foreground shadow-card">
            <Home size={17} aria-hidden />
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
                className={cn(
                  "inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-[var(--accent-soft)] text-primary"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                )}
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
