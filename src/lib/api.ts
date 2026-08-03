import type {
  ApiResponse,
  AuthResponse,
  Category,
  CreatePropertyInput,
  CreateRentalInput,
  CreateReviewInput,
  Payment,
  PropertiesResponse,
  Property,
  RentalRequest,
  User,
} from "@/types";
import Cookies from "js-cookie";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://rent-nest-l2-b7-a4.vercel.app/api";

class ApiError extends Error {
  status: number;
  details?: { field: string; message: string }[];

  constructor(
    message: string,
    status: number,
    details?: { field: string; message: string }[]
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = Cookies.get("token");

  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  if (token) {
    (headers as Record<string, string>)["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  let body: ApiResponse<T>;
  try {
    body = await res.json();
  } catch {
    throw new ApiError("Invalid server response", res.status);
  }

  if (!res.ok || !body.success) {
    throw new ApiError(
      body.message || "Request failed",
      res.status,
      body.errorDetails
    );
  }

  return body.data;
}

// ─── Auth ───────────────────────────────────────────────────────────────────
export const authApi = {
  register: (data: {
    name: string;
    email: string;
    password: string;
    phone?: string;
    role: "TENANT" | "LANDLORD";
  }) =>
    request<AuthResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  login: (data: { email: string; password: string }) =>
    request<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  me: () => request<User>("/auth/me"),
};

// ─── Properties (public) ────────────────────────────────────────────────────
export const propertiesApi = {
  list: (params?: Record<string, string | number | undefined>) => {
    const search = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== "" && v !== null) {
          search.set(k, String(v));
        }
      });
    }
    const qs = search.toString();
    return request<PropertiesResponse>(`/properties${qs ? `?${qs}` : ""}`);
  },

  get: (id: string) => request<Property>(`/properties/${id}`),

  categories: () => request<Category[]>("/categories"),
};

// ─── Landlord ───────────────────────────────────────────────────────────────
export const landlordApi = {
  properties: () => request<Property[]>("/landlord/properties"),

  createProperty: (data: CreatePropertyInput) =>
    request<Property>("/landlord/properties", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  updateProperty: (id: string, data: Partial<CreatePropertyInput>) =>
    request<Property>(`/landlord/properties/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  deleteProperty: (id: string) =>
    request<{ message: string }>(`/landlord/properties/${id}`, {
      method: "DELETE",
    }),

  requests: () => request<RentalRequest[]>("/landlord/requests"),

  updateRequest: (id: string, status: "APPROVED" | "REJECTED") =>
    request<RentalRequest>(`/landlord/requests/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),
};

// ─── Tenant Rentals ─────────────────────────────────────────────────────────
export const rentalsApi = {
  create: (data: CreateRentalInput) =>
    request<RentalRequest>("/rentals", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  list: () => request<RentalRequest[]>("/rentals"),

  get: (id: string) => request<RentalRequest>(`/rentals/${id}`),
};

// ─── Payments ───────────────────────────────────────────────────────────────
export const paymentsApi = {
  create: (rentalRequestId: string) =>
    request<{ checkoutUrl: string; sessionId?: string }>("/payments/create", {
      method: "POST",
      body: JSON.stringify({ rentalRequestId }),
    }),

  confirm: (sessionId: string) =>
    request<Payment>("/payments/confirm", {
      method: "POST",
      body: JSON.stringify({ sessionId }),
    }),

  list: () => request<Payment[]>("/payments"),

  get: (id: string) => request<Payment>(`/payments/${id}`),
};

// ─── Reviews ────────────────────────────────────────────────────────────────
export const reviewsApi = {
  create: (data: CreateReviewInput) =>
    request<unknown>("/reviews", {
      method: "POST",
      body: JSON.stringify(data),
    }),
};

// ─── Admin ──────────────────────────────────────────────────────────────────
export const adminApi = {
  users: () => request<User[]>("/admin/users"),

  updateUser: (id: string, status: "ACTIVE" | "BANNED") =>
    request<User>(`/admin/users/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),

  properties: () => request<Property[]>("/admin/properties"),

  rentals: () => request<RentalRequest[]>("/admin/rentals"),

  createCategory: (name: string) =>
    request<Category>("/admin/categories", {
      method: "POST",
      body: JSON.stringify({ name }),
    }),
};

export { ApiError };
