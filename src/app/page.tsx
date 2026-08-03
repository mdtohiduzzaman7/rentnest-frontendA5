"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { propertiesApi } from "@/lib/api";
import { PropertyCard } from "@/components/properties/property-card";
import { Button } from "@/components/ui/button";
import { ArrowRight, Building2, Search, Shield, Zap } from "lucide-react";

export default function HomePage() {
  const { data, isLoading } = useQuery({
    queryKey: ["properties", "featured"],
    queryFn: () => propertiesApi.list({ limit: 6, page: 1 }),
  });

  const properties = data?.properties ?? [];

  return (
    <div>
      <section className="relative overflow-hidden bg-slate-900 px-4 py-20 sm:px-6 lg:px-8">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-emerald-900/40 via-slate-900 to-slate-900" />
        <div className="relative mx-auto max-w-4xl text-center">
          <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
            Find your next{" "}
            <span className="text-emerald-400">nest</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-300">
            Browse verified rental properties, submit requests, and pay securely.
            Built for tenants, landlords, and admins.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link href="/properties">
              <Button size="lg" className="gap-2">
                <Search className="h-4 w-4" />
                Browse Properties
              </Button>
            </Link>
            <Link href="/auth/register">
              <Button
                size="lg"
                variant="outline"
                className="border-slate-600 bg-transparent text-white hover:bg-slate-800"
              >
                List your property
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-6 sm:grid-cols-3">
          {[
            {
              icon: Search,
              title: "Smart Search",
              desc: "Filter by city, price, type, and amenities with real-time results.",
            },
            {
              icon: Shield,
              title: "Secure Payments",
              desc: "Pay rent securely via Stripe Checkout. Full history in your dashboard.",
            },
            {
              icon: Zap,
              title: "Fast Approvals",
              desc: "Landlords review requests instantly. Track status with clear badges.",
            },
          ].map((f) => (
            <div
              key={f.title}
              className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                <f.icon className="h-5 w-5" />
              </div>
              <h3 className="font-semibold text-slate-900">{f.title}</h3>
              <p className="mt-1 text-sm text-slate-500">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              Featured Properties
            </h2>
            <p className="mt-1 text-slate-500">
              Hand-picked listings ready for you
            </p>
          </div>
          <Link href="/properties">
            <Button variant="outline" size="sm" className="gap-1">
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>

        {isLoading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="aspect-[4/3] animate-pulse rounded-xl bg-slate-200"
              />
            ))}
          </div>
        ) : properties.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white py-16 text-center">
            <Building2 className="mb-3 h-10 w-10 text-slate-300" />
            <p className="font-medium text-slate-600">No properties yet</p>
            <p className="mt-1 text-sm text-slate-400">
              Check back soon or list your own as a landlord.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {properties.map((p) => (
              <PropertyCard key={p.id} property={p} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
