"use client";

import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { rentalsApi, paymentsApi, ApiError } from "@/lib/api";
import { formatPrice, formatDate } from "@/lib/utils";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { CreditCard, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function PayPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const { data: rental, isLoading } = useQuery({
    queryKey: ["rental", id],
    queryFn: () => rentalsApi.get(id),
    enabled: !!id,
  });

  const payMutation = useMutation({
    mutationFn: () => paymentsApi.create(id),
    onSuccess: (data) => {
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      } else {
        toast.error("No checkout URL returned");
      }
    },
    onError: (err) => {
      toast.error(err instanceof ApiError ? err.message : "Payment failed");
    },
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16">
        <div className="h-48 animate-pulse rounded-xl bg-slate-200" />
      </div>
    );
  }

  if (!rental) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <p>Request not found</p>
        <Link href="/dashboard/tenant">
          <Button variant="outline" className="mt-4">
            Back
          </Button>
        </Link>
      </div>
    );
  }

  const canPay =
    rental.status === "PAYMENT_DUE" || rental.status === "APPROVED";

  return (
    <div className="mx-auto max-w-lg px-4 py-12">
      <Link
        href="/dashboard/tenant"
        className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800"
      >
        <ArrowLeft className="h-4 w-4" /> Back to dashboard
      </Link>

      <Card>
        <CardHeader>
          <h1 className="text-xl font-bold">Complete Payment</h1>
          <p className="text-sm text-slate-500">
            You will be redirected to Stripe Checkout
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-lg bg-slate-50 p-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">Property</span>
              <span className="font-medium">
                {rental.property?.title ?? "—"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Move-in</span>
              <span>{formatDate(rental.moveInDate)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Duration</span>
              <span>{rental.durationMonths} months</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Status</span>
              <StatusBadge status={rental.status} />
            </div>
            {rental.property?.price && (
              <div className="flex justify-between border-t border-slate-200 pt-2">
                <span className="font-medium">Amount</span>
                <span className="text-lg font-bold text-emerald-600">
                  {formatPrice(rental.property.price)}
                </span>
              </div>
            )}
          </div>

          {canPay ? (
            <Button
              className="w-full gap-2"
              size="lg"
              loading={payMutation.isPending}
              onClick={() => payMutation.mutate()}
            >
              <CreditCard className="h-4 w-4" />
              Proceed to Stripe
            </Button>
          ) : (
            <p className="text-center text-sm text-slate-500">
              This request is not ready for payment (status: {rental.status}).
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
