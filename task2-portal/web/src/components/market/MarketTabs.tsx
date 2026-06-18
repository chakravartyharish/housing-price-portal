"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { href: "/market", label: "Dashboard" },
  { href: "/market/properties", label: "Properties" },
  { href: "/market/what-if", label: "What-if" },
];

export function MarketTabs() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Market sections"
      className="flex gap-2 border-b border-[var(--border)]"
    >
      {tabs.map((t) => {
        const active = pathname === t.href;
        return (
          <Link
            key={t.href}
            href={t.href}
            aria-current={active ? "page" : undefined}
            className={`-mb-px border-b-2 px-3 py-2 text-sm font-medium transition-colors ${
              active
                ? "border-[var(--primary)] text-[var(--primary)]"
                : "border-transparent text-[var(--muted-foreground)] hover:border-[var(--border)] hover:text-[var(--foreground)]"
            }`}
          >
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
