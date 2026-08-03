"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { paymentsApi } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { CheckCircle2 } from "lucide-react";

function SuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => {
    if (sessionId) {
      paymentsApi
        .confirm(sessionId)
        .then(() => setConfirmed(true))
        .catch(() => setConfirmed(true));
    } else {
      setConfirmed(true);
    }
  }, [sessionId]);

  return (
    <div className="max-w-md text-center">
      <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100">
        <CheckCircle2 className="h-8 w-8 text-emerald-600" />
      </div>
      <h1 className="text-2xl font-bold text-slate-900">Payment Successful</h1>
      <p className="mt-2 text-slate-500">
        {confirmed
          ? "Your rental is now active. You can leave a review from your dashboard."
          : "Confirming your payment…"}
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <Link href="/dashboard/tenant">
          <Button>Go to Dashboard</Button>
        </Link>
        <Link href="/properties">
          <Button variant="outline">Browse More</Button>
        </Link>
      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4">
      <Suspense
        fallback={
          <div className="h-32 w-64 animate-pulse rounded-xl bg-slate-200" />
        }
      >
        <SuccessContent />
      </Suspense>
    </div>
  );
}
