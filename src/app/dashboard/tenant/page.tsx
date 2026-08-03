"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { rentalsApi, paymentsApi, reviewsApi, ApiError } from "@/lib/api";
import { formatPrice, formatDate } from "@/lib/utils";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { CreditCard, FileText, Star } from "lucide-react";
import { useState } from "react";

const reviewSchema = z.object({
  rating: z.coerce.number().min(1).max(5),
  comment: z.string().optional(),
});

export default function TenantDashboard() {
  const queryClient = useQueryClient();
  const [reviewFor, setReviewFor] = useState<string | null>(null);

  const { data: rentals = [], isLoading: loadingRentals } = useQuery({
    queryKey: ["rentals"],
    queryFn: () => rentalsApi.list(),
  });

  const { data: payments = [], isLoading: loadingPayments } = useQuery({
    queryKey: ["payments"],
    queryFn: () => paymentsApi.list(),
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(reviewSchema),
    defaultValues: { rating: 5 },
  });

  const reviewMutation = useMutation({
    mutationFn: (data: { rentalRequestId: string; rating: number; comment?: string }) =>
      reviewsApi.create(data),
    onSuccess: () => {
      toast.success("Review submitted!");
      setReviewFor(null);
      reset();
      queryClient.invalidateQueries({ queryKey: ["rentals"] });
    },
    onError: (err) =>
      toast.error(err instanceof ApiError ? err.message : "Failed"),
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-slate-900">Tenant Dashboard</h1>
      <p className="mt-1 text-slate-500">
        Manage your rental requests, payments, and reviews
      </p>

      {/* Requests */}
      <section className="mt-8">
        <div className="mb-4 flex items-center gap-2">
          <FileText className="h-5 w-5 text-emerald-600" />
          <h2 className="text-lg font-semibold">Rental Requests</h2>
        </div>

        {loadingRentals ? (
          <div className="space-y-3">
            {[1, 2].map((i) => (
              <div key={i} className="h-24 animate-pulse rounded-xl bg-slate-200" />
            ))}
          </div>
        ) : rentals.length === 0 ? (
          <Card>
            <CardContent className="py-10 text-center text-slate-500">
              No rental requests yet.{" "}
              <Link href="/properties" className="text-emerald-600 hover:underline">
                Browse properties
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {rentals.map((r) => (
              <Card key={r.id}>
                <CardContent className="flex flex-wrap items-center justify-between gap-4 py-4">
                  <div>
                    <p className="font-medium text-slate-900">
                      {r.property?.title ?? "Property"}
                    </p>
                    <p className="text-sm text-slate-500">
                      Move-in {formatDate(r.moveInDate)} · {r.durationMonths} months
                    </p>
                    <div className="mt-1.5">
                      <StatusBadge status={r.status} />
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {(r.status === "PAYMENT_DUE" || r.status === "APPROVED") && (
                      <Link href={`/dashboard/tenant/requests/${r.id}/pay`}>
                        <Button size="sm" className="gap-1.5">
                          <CreditCard className="h-3.5 w-3.5" />
                          Pay Now
                        </Button>
                      </Link>
                    )}
                    {(r.status === "ACTIVE" || r.status === "COMPLETED") &&
                      !r.review && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="gap-1.5"
                          onClick={() => setReviewFor(r.id)}
                        >
                          <Star className="h-3.5 w-3.5" />
                          Leave Review
                        </Button>
                      )}
                  </div>
                </CardContent>

                {reviewFor === r.id && (
                  <div className="border-t border-slate-100 px-5 py-4">
                    <form
                      onSubmit={handleSubmit((d) =>
                        reviewMutation.mutate({
                          rentalRequestId: r.id,
                          rating: d.rating,
                          comment: d.comment,
                        })
                      )}
                      className="flex flex-wrap items-end gap-3"
                    >
                      <Input
                        id="rating"
                        label="Rating (1-5)"
                        type="number"
                        min={1}
                        max={5}
                        className="w-24"
                        error={errors.rating?.message as string}
                        {...register("rating")}
                      />
                      <div className="flex-1 space-y-1.5">
                        <label className="block text-sm font-medium text-slate-700">
                          Comment
                        </label>
                        <input
                          className="flex h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                          placeholder="Optional"
                          {...register("comment")}
                        />
                      </div>
                      <Button type="submit" size="sm" loading={isSubmitting}>
                        Submit
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => setReviewFor(null)}
                      >
                        Cancel
                      </Button>
                    </form>
                  </div>
                )}
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Payments */}
      <section className="mt-10">
        <div className="mb-4 flex items-center gap-2">
          <CreditCard className="h-5 w-5 text-emerald-600" />
          <h2 className="text-lg font-semibold">Payment History</h2>
        </div>

        {loadingPayments ? (
          <div className="h-32 animate-pulse rounded-xl bg-slate-200" />
        ) : payments.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-slate-500">
              No payments yet
            </CardContent>
          </Card>
        ) : (
          <Card>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-left text-slate-500">
                    <th className="px-5 py-3 font-medium">Transaction</th>
                    <th className="px-5 py-3 font-medium">Amount</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                    <th className="px-5 py-3 font-medium">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((p) => (
                    <tr key={p.id} className="border-b border-slate-50">
                      <td className="px-5 py-3 font-mono text-xs">
                        {p.transactionId.slice(0, 16)}…
                      </td>
                      <td className="px-5 py-3 font-medium">
                        {formatPrice(p.amount, p.currency)}
                      </td>
                      <td className="px-5 py-3">
                        <StatusBadge status={p.status} />
                      </td>
                      <td className="px-5 py-3 text-slate-500">
                        {formatDate(p.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </section>
    </div>
  );
}
