import Link from "next/link";
import { Calculator, BarChart3, ArrowRight } from "lucide-react";
import { Card } from "@/components/ui";

const apps = [
  {
    href: "/estimator",
    title: "Property Value Estimator",
    backend: "Python · FastAPI",
    icon: Calculator,
    description:
      "Enter property details to get an instant ML price prediction. Keep a history of estimates and compare multiple properties side by side.",
    points: ["Validated input form", "Tabular + chart results", "History & comparison"],
  },
  {
    href: "/market",
    title: "Property Market Analysis",
    backend: "Java · Spring Boot",
    icon: BarChart3,
    description:
      "Explore the housing market with an interactive dashboard, segment filters, a what-if pricing tool, and CSV/PDF export.",
    points: ["Aggregate statistics", "Filters & sortable tables", "What-if analysis + export"],
  },
];

export default function Home() {
  return (
    <div className="fade-in space-y-10">
      <section className="space-y-3">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Housing Price Portal
        </h1>
        <p className="max-w-2xl text-[var(--muted)]">
          One Next.js portal hosting two independent applications with different
          backends — both powered by the same housing-price ML model.
        </p>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        {apps.map(({ href, title, backend, icon: Icon, description, points }) => (
          <Link key={href} href={href} className="group">
            <Card className="h-full p-6 transition-shadow hover:shadow-md">
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-lg bg-indigo-50 text-[var(--primary)]">
                  <Icon size={22} aria-hidden />
                </span>
                <div>
                  <h2 className="text-lg font-semibold">{title}</h2>
                  <p className="text-xs font-medium uppercase tracking-wide text-[var(--muted)]">
                    {backend}
                  </p>
                </div>
              </div>
              <p className="mt-4 text-sm text-[var(--muted)]">{description}</p>
              <ul className="mt-4 space-y-1 text-sm">
                {points.map((p) => (
                  <li key={p} className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                    {p}
                  </li>
                ))}
              </ul>
              <span className="mt-5 inline-flex items-center gap-1 text-sm font-medium text-[var(--primary)]">
                Open app
                <ArrowRight
                  size={16}
                  className="transition-transform group-hover:translate-x-0.5"
                  aria-hidden
                />
              </span>
            </Card>
          </Link>
        ))}
      </section>
    </div>
  );
}
