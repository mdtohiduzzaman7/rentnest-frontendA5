"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { XCircle } from "lucide-react";

export default function PaymentCancelPage() {
  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4">
      <div className="max-w-md text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
          <XCircle className="h-8 w-8 text-red-600" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Payment Cancelled</h1>
        <p className="mt-2 text-slate-500">
          You cancelled the payment. You can try again anytime from your
          dashboard.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/dashboard/tenant">
            <Button>Back to Dashboard</Button>
          </Link>
          <Link href="/properties">
            <Button variant="outline">Browse Properties</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
