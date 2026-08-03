"use client";

import { Suspense, useCallback, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams, useRouter } from "next/navigation";
import { propertiesApi } from "@/lib/api";
import { PropertyCard } from "@/components/properties/property-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Building2, SlidersHorizontal } from "lucide-react";
import type { PropertyType } from "@/types";

const TYPES: PropertyType[] = [
  "APARTMENT",
  "HOUSE",
  "STUDIO",
  "ROOM",
  "VILLA",
  "OFFICE",
];

function PropertiesContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [showFilters, setShowFilters] = useState(false);

  const filters = {
    city: searchParams.get("city") || "",
    type: searchParams.get("type") || "",
    minPrice: searchParams.get("minPrice") || "",
    maxPrice: searchParams.get("maxPrice") || "",
    page: searchParams.get("page") || "1",
  };

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["properties", filters],
    queryFn: () =>
      propertiesApi.list({
        city: filters.city || undefined,
        type: filters.type || undefined,
        minPrice: filters.minPrice ? Number(filters.minPrice) : undefined,
        maxPrice: filters.maxPrice ? Number(filters.maxPrice) : undefined,
        page: Number(filters.page) || 1,
        limit: 12,
      }),
  });

  const updateFilters = useCallback(
    (updates: Record<string, string>) => {
      const params = new URLSearchParams(searchParams.toString());
      Object.entries(updates).forEach(([k, v]) => {
        if (v) params.set(k, v);
        else params.delete(k);
      });
      if (!("page" in updates)) params.set("page", "1");
      router.push(`/properties?${params.toString()}`);
    },
    [searchParams, router]
  );

  const properties = data?.properties ?? [];
  const pagination = data?.pagination;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Properties</h1>
          <p className="text-sm text-slate-500">
            {pagination
              ? `${pagination.total} listing${pagination.total !== 1 ? "s" : ""}`
              : "Browse available rentals"}
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="gap-1.5 md:hidden"
          onClick={() => setShowFilters(!showFilters)}
        >
          <SlidersHorizontal className="h-4 w-4" />
          Filters
        </Button>
      </div>

      <div className="flex flex-col gap-6 lg:flex-row">
        <aside
          className={`w-full shrink-0 space-y-4 rounded-xl border border-slate-200 bg-white p-4 lg:w-64 ${
            showFilters ? "block" : "hidden lg:block"
          }`}
        >
          <h2 className="font-semibold text-slate-900">Filters</h2>
          <Input
            label="City"
            placeholder="e.g. Dhaka"
            defaultValue={filters.city}
            onBlur={(e) => updateFilters({ city: e.target.value })}
          />
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-slate-700">
              Type
            </label>
            <select
              className="flex h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
              value={filters.type}
              onChange={(e) => updateFilters({ type: e.target.value })}
            >
              <option value="">All types</option>
              {TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Input
              label="Min price"
              type="number"
              placeholder="0"
              defaultValue={filters.minPrice}
              onBlur={(e) => updateFilters({ minPrice: e.target.value })}
            />
            <Input
              label="Max price"
              type="number"
              placeholder="Any"
              defaultValue={filters.maxPrice}
              onBlur={(e) => updateFilters({ maxPrice: e.target.value })}
            />
          </div>
          <Button
            variant="outline"
            size="sm"
            className="w-full"
            onClick={() => router.push("/properties")}
          >
            Clear filters
          </Button>
        </aside>

        <div className="flex-1">
          {isLoading || isFetching ? (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="aspect-[4/3] animate-pulse rounded-xl bg-slate-200"
                />
              ))}
            </div>
          ) : properties.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white py-20 text-center">
              <Building2 className="mb-3 h-10 w-10 text-slate-300" />
              <p className="font-medium text-slate-600">No properties found</p>
              <p className="mt-1 text-sm text-slate-400">
                Try adjusting your filters
              </p>
            </div>
          ) : (
            <>
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {properties.map((p) => (
                  <PropertyCard key={p.id} property={p} />
                ))}
              </div>
              {pagination && pagination.totalPages > 1 && (
                <div className="mt-8 flex items-center justify-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={Number(filters.page) <= 1}
                    onClick={() =>
                      updateFilters({
                        page: String(Number(filters.page) - 1),
                      })
                    }
                  >
                    Previous
                  </Button>
                  <span className="text-sm text-slate-500">
                    Page {pagination.page} of {pagination.totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={Number(filters.page) >= pagination.totalPages}
                    onClick={() =>
                      updateFilters({
                        page: String(Number(filters.page) + 1),
                      })
                    }
                  >
                    Next
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function PropertiesPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-8">
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="aspect-[4/3] animate-pulse rounded-xl bg-slate-200"
              />
            ))}
          </div>
        </div>
      }
    >
      <PropertiesContent />
    </Suspense>
  );
}
