"use client";

import Image from "next/image";
import Link from "next/link";
import type { Property } from "@/types";
import { formatPrice } from "@/lib/utils";
import { StatusBadge } from "@/components/ui/badge";
import { Bath, Bed, MapPin, Maximize } from "lucide-react";

export function PropertyCard({ property }: { property: Property }) {
  const image =
    property.images?.[0] ||
    "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&q=80";

  return (
    <Link
      href={`/properties/${property.id}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
        <Image
          src={image}
          alt={property.title}
          fill
          className="object-cover transition duration-300 group-hover:scale-105"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          unoptimized
        />
        <div className="absolute left-3 top-3">
          <StatusBadge status={property.status} />
        </div>
        <div className="absolute bottom-3 right-3 rounded-lg bg-white/95 px-2.5 py-1 text-sm font-semibold text-slate-900 shadow-sm backdrop-blur">
          {formatPrice(property.price)}
          <span className="text-xs font-normal text-slate-500">/mo</span>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="line-clamp-1 font-semibold text-slate-900 group-hover:text-emerald-700">
          {property.title}
        </h3>
        <p className="flex items-center gap-1 text-sm text-slate-500">
          <MapPin className="h-3.5 w-3.5 shrink-0" />
          <span className="line-clamp-1">
            {property.address}, {property.city}
          </span>
        </p>
        <div className="mt-auto flex items-center gap-3 pt-2 text-xs text-slate-500">
          <span className="flex items-center gap-1">
            <Bed className="h-3.5 w-3.5" />
            {property.bedrooms} bed
          </span>
          <span className="flex items-center gap-1">
            <Bath className="h-3.5 w-3.5" />
            {property.bathrooms} bath
          </span>
          {property.areaSqft ? (
            <span className="flex items-center gap-1">
              <Maximize className="h-3.5 w-3.5" />
              {property.areaSqft} sqft
            </span>
          ) : null}
          <span className="ml-auto rounded bg-slate-100 px-1.5 py-0.5 font-medium text-slate-600">
            {property.type}
          </span>
        </div>
      </div>
    </Link>
  );
}
