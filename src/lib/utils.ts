import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(price: number, currency = "BDT") {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(price);
}

export function formatDate(date: string | Date) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}

export function getStatusColor(status: string) {
  const map: Record<string, string> = {
    PENDING: "bg-amber-100 text-amber-800 border-amber-200",
    APPROVED: "bg-blue-100 text-blue-800 border-blue-200",
    PAYMENT_DUE: "bg-blue-100 text-blue-800 border-blue-200",
    REJECTED: "bg-red-100 text-red-800 border-red-200",
    ACTIVE: "bg-emerald-100 text-emerald-800 border-emerald-200",
    COMPLETED: "bg-slate-100 text-slate-700 border-slate-200",
    CANCELLED: "bg-slate-100 text-slate-600 border-slate-200",
    AVAILABLE: "bg-emerald-100 text-emerald-800 border-emerald-200",
    UNAVAILABLE: "bg-slate-100 text-slate-600 border-slate-200",
    RENTED: "bg-violet-100 text-violet-800 border-violet-200",
    BANNED: "bg-red-100 text-red-800 border-red-200",
  };
  return map[status] ?? "bg-slate-100 text-slate-700 border-slate-200";
}

export function statusLabel(status: string) {
  if (status === "PAYMENT_DUE") return "Payment Due";
  return status.charAt(0) + status.slice(1).toLowerCase().replace(/_/g, " ");
}
