"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { landlordApi } from "@/lib/api";
import { formatPrice } from "@/lib/utils";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Building2,
  ClipboardList,
  Plus,
  Pencil,
  Trash2,
} from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ApiError } from "@/lib/api";

export default function LandlordDashboard() {
  const queryClient = useQueryClient();

  const { data: properties = [], isLoading } = useQuery({
    queryKey: ["landlord-properties"],
    queryFn: () => landlordApi.properties(),
  });

  const { data: requests = [] } = useQuery({
    queryKey: ["landlord-requests"],
    queryFn: () => landlordApi.requests(),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => landlordApi.deleteProperty(id),
    onSuccess: () => {
      toast.success("Property deleted");
      queryClient.invalidateQueries({ queryKey: ["landlord-properties"] });
    },
    onError: (err) =>
      toast.error(err instanceof ApiError ? err.message : "Delete failed"),
  });

  const pendingCount = requests.filter((r) => r.status === "PENDING").length;
  const totalEarnings = properties.reduce((s, p) => s + (p.price || 0), 0);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Landlord Dashboard
          </h1>
          <p className="mt-1 text-slate-500">
            Manage properties and rental requests
          </p>
        </div>
        <Link href="/dashboard/landlord/properties/new">
          <Button className="gap-1.5">
            <Plus className="h-4 w-4" />
            Add Property
          </Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {[
          {
            label: "Properties",
            value: properties.length,
            icon: Building2,
          },
          {
            label: "Pending Requests",
            value: pendingCount,
            icon: ClipboardList,
          },
          {
            label: "Listed Value /mo",
            value: formatPrice(totalEarnings),
            icon: Building2,
          },
        ].map((s) => (
          <Card key={s.label}>
            <CardContent className="flex items-center gap-4 py-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                <s.icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm text-slate-500">{s.label}</p>
                <p className="text-xl font-bold text-slate-900">{s.value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Properties */}
      <section className="mt-10">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">My Properties</h2>
          <Link href="/dashboard/landlord/requests">
            <Button variant="outline" size="sm">
              View Requests ({pendingCount} pending)
            </Button>
          </Link>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2].map((i) => (
              <div key={i} className="h-20 animate-pulse rounded-xl bg-slate-200" />
            ))}
          </div>
        ) : properties.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Building2 className="mx-auto mb-3 h-10 w-10 text-slate-300" />
              <p className="font-medium text-slate-600">No properties yet</p>
              <Link href="/dashboard/landlord/properties/new">
                <Button className="mt-4" size="sm">
                  Create your first listing
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {properties.map((p) => (
              <Card key={p.id}>
                <CardContent className="flex flex-wrap items-center justify-between gap-4 py-4">
                  <div>
                    <p className="font-medium text-slate-900">{p.title}</p>
                    <p className="text-sm text-slate-500">
                      {p.city} · {formatPrice(p.price)}/mo
                    </p>
                    <div className="mt-1">
                      <StatusBadge status={p.status} />
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Link href={`/dashboard/landlord/properties/${p.id}/edit`}>
                      <Button variant="outline" size="sm">
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                    </Link>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-red-600 hover:bg-red-50"
                      onClick={() => {
                        if (confirm("Delete this property?")) {
                          deleteMutation.mutate(p.id);
                        }
                      }}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
