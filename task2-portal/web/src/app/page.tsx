import Link from "next/link";
import {
  Calculator,
  BarChart3,
  ArrowRight,
  Sparkles,
  Boxes,
  Cpu,
} from "lucide-react";
import { Card, Badge } from "@/components/ui";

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

const highlights = [
  { icon: Cpu, label: "One shared ML model", value: "Both apps · same predictions" },
  { icon: Boxes, label: "Independent backends", value: "Python + Java microservices" },
  { icon: Sparkles, label: "Modern frontend", value: "Next.js App Router · RSC" },
];

export default function Home() {
  return (
    <div className="fade-in space-y-12">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-2xl border border-border bg-card px-6 py-12 shadow-card sm:px-10 sm:py-16">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-[var(--accent-soft)] blur-3xl"
        />
        <div className="relative max-w-2xl space-y-5">
          <Badge tone="primary">
            <Sparkles size={13} aria-hidden /> ML-powered housing portal
          </Badge>
          <h1 className="font-serif text-4xl font-bold tracking-tight sm:text-5xl">
            Price any property,{" "}
            <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              analyze the whole market
            </span>
            .
          </h1>
          <p className="max-w-xl text-lg text-muted-foreground">
            One Next.js portal hosting two independent applications with different
            backends — both powered by the same housing-price machine-learning model.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              href="/estimator"
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-gradient-to-br from-primary to-[var(--primary-hover)] px-6 text-sm font-medium text-primary-foreground shadow-[0_6px_16px_-4px_rgb(15_122_90_/_0.45)] transition hover:brightness-105"
            >
              Try the Estimator <ArrowRight size={16} aria-hidden />
            </Link>
            <Link
              href="/market"
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-border bg-card px-6 text-sm font-medium text-foreground shadow-card transition-colors hover:bg-secondary"
            >
              Explore the Market
            </Link>
          </div>
        </div>
      </section>

      {/* Highlights strip */}
      <section className="grid gap-4 sm:grid-cols-3">
        {highlights.map(({ icon: Icon, label, value }) => (
          <Card key={label} className="flex items-center gap-3 p-4">
            <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-[var(--accent-soft)] text-primary">
              <Icon size={20} aria-hidden />
            </span>
            <div>
              <p className="text-sm font-semibold">{label}</p>
              <p className="text-xs text-muted-foreground">{value}</p>
            </div>
          </Card>
        ))}
      </section>

      {/* App cards */}
      <section className="space-y-5">
        <div className="flex items-end justify-between">
          <h2 className="font-serif text-2xl font-semibold tracking-tight">Applications</h2>
          <p className="text-sm text-muted-foreground">Two apps, one model</p>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          {apps.map(({ href, title, backend, icon: Icon, description, points }) => (
            <Link key={href} href={href} className="group">
              <Card className="flex h-full flex-col p-6 transition-all hover:-translate-y-0.5 hover:shadow-card-lg">
                <div className="flex items-center gap-3">
                  <span className="grid size-12 place-items-center rounded-xl bg-[var(--accent-soft)] text-primary transition-transform group-hover:scale-105">
                    <Icon size={24} aria-hidden />
                  </span>
                  <div>
                    <h3 className="font-serif text-lg font-semibold">{title}</h3>
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      {backend}
                    </p>
                  </div>
                </div>
                <p className="mt-4 text-sm text-muted-foreground">{description}</p>
                <ul className="mt-4 space-y-2 text-sm">
                  {points.map((p) => (
                    <li key={p} className="flex items-center gap-2">
                      <span className="size-1.5 rounded-full bg-accent" />
                      {p}
                    </li>
                  ))}
                </ul>
                <span className="mt-6 inline-flex items-center gap-1 text-sm font-medium text-primary">
                  Open app
                  <ArrowRight
                    size={16}
                    className="transition-transform group-hover:translate-x-1"
                    aria-hidden
                  />
                </span>
              </Card>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
