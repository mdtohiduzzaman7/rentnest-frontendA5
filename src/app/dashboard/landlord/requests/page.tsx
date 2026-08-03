"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { landlordApi, ApiError } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import { Check, X, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function LandlordRequestsPage() {
  const queryClient = useQueryClient();

  const { data: requests = [], isLoading } = useQuery({
    queryKey: ["landlord-requests"],
    queryFn: () => landlordApi.requests(),
  });

  const mutation = useMutation({
    mutationFn: ({
      id,
      status,
    }: {
      id: string;
      status: "APPROVED" | "REJECTED";
    }) => landlordApi.updateRequest(id, status),
    onSuccess: (_, vars) => {
      toast.success(
        vars.status === "APPROVED" ? "Request approved" : "Request rejected"
      );
      queryClient.invalidateQueries({ queryKey: ["landlord-requests"] });
    },
    onError: (err) =>
      toast.error(err instanceof ApiError ? err.message : "Action failed"),
  });

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <Link
        href="/dashboard/landlord"
        className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800"
      >
        <ArrowLeft className="h-4 w-4" /> Back to dashboard
      </Link>
      <h1 className="text-2xl font-bold text-slate-900">Incoming Requests</h1>
      <p className="mt-1 text-slate-500">
        Approve or reject rental requests for your properties
      </p>

      <div className="mt-6 space-y-3">
        {isLoading ? (
          [1, 2, 3].map((i) => (
            <div key={i} className="h-24 animate-pulse rounded-xl bg-slate-200" />
          ))
        ) : requests.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-slate-500">
              No requests yet
            </CardContent>
          </Card>
        ) : (
          requests.map((r) => (
            <Card key={r.id}>
              <CardContent className="flex flex-wrap items-center justify-between gap-4 py-4">
                <div>
                  <p className="font-medium text-slate-900">
                    {r.property?.title ?? "Property"}
                  </p>
                  <p className="text-sm text-slate-500">
                    Tenant: {r.tenant?.name ?? "—"} · Move-in{" "}
                    {formatDate(r.moveInDate)} · {r.durationMonths} mo
                  </p>
                  {r.message && (
                    <p className="mt-1 text-sm italic text-slate-400">
                      &ldquo;{r.message}&rdquo;
                    </p>
                  )}
                  <div className="mt-1.5">
                    <StatusBadge status={r.status} />
                  </div>
                </div>
                {r.status === "PENDING" && (
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      className="gap-1"
                      loading={mutation.isPending}
                      onClick={() =>
                        mutation.mutate({ id: r.id, status: "APPROVED" })
                      }
                    >
                      <Check className="h-3.5 w-3.5" />
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      className="gap-1"
                      loading={mutation.isPending}
                      onClick={() =>
                        mutation.mutate({ id: r.id, status: "REJECTED" })
                      }
                    >
                      <X className="h-3.5 w-3.5" />
                      Reject
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
