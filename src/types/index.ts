export type Role = "TENANT" | "LANDLORD" | "ADMIN";
export type UserStatus = "ACTIVE" | "BANNED";
export type PropertyType = "APARTMENT" | "HOUSE" | "STUDIO" | "ROOM" | "VILLA" | "OFFICE";
export type PropertyStatus = "AVAILABLE" | "UNAVAILABLE" | "RENTED";
export type RentalRequestStatus =
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "PAYMENT_DUE"
  | "ACTIVE"
  | "COMPLETED"
  | "CANCELLED";
export type PaymentStatus = "PENDING" | "COMPLETED" | "FAILED" | "REFUNDED";

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  role: Role;
  status: UserStatus;
  avatarUrl?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  createdAt: string;
  updatedAt: string;
}

export interface Property {
  id: string;
  title: string;
  description: string;
  type: PropertyType;
  status: PropertyStatus;
  price: number;
  bedrooms: number;
  bathrooms: number;
  areaSqft?: number | null;
  address: string;
  city: string;
  region?: string | null;
  country: string;
  amenities: string[];
  images: string[];
  createdAt: string;
  updatedAt: string;
  landlordId: string;
  categoryId?: string | null;
  category?: Category | null;
  landlord?: Pick<User, "id" | "name" | "email" | "phone" | "avatarUrl">;
  reviews?: Review[];
  _count?: { rentalRequests?: number; reviews?: number };
}

export interface RentalRequest {
  id: string;
  status: RentalRequestStatus;
  moveInDate: string;
  durationMonths: number;
  message?: string | null;
  rejectReason?: string | null;
  createdAt: string;
  updatedAt: string;
  tenantId: string;
  propertyId: string;
  property?: Property;
  tenant?: Pick<User, "id" | "name" | "email" | "phone">;
  payments?: Payment[];
  review?: Review | null;
}

export interface Payment {
  id: string;
  transactionId: string;
  amount: number;
  currency: string;
  method: string;
  provider: "STRIPE" | "SSLCOMMERZ";
  status: PaymentStatus;
  providerSessionId?: string | null;
  paidAt?: string | null;
  createdAt: string;
  updatedAt: string;
  rentalRequestId: string;
  tenantId: string;
  rentalRequest?: RentalRequest;
}

export interface Review {
  id: string;
  rating: number;
  comment?: string | null;
  createdAt: string;
  updatedAt: string;
  tenantId: string;
  propertyId: string;
  rentalRequestId: string;
  tenant?: Pick<User, "id" | "name" | "avatarUrl">;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  errorDetails?: { field: string; message: string }[];
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PropertiesResponse {
  properties: Property[];
  pagination: Pagination;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface CreatePropertyInput {
  title: string;
  description: string;
  type: PropertyType;
  price: number;
  bedrooms: number;
  bathrooms: number;
  areaSqft?: number;
  address: string;
  city: string;
  region?: string;
  country?: string;
  amenities?: string[];
  images?: string[];
  categoryId?: string;
}

export interface CreateRentalInput {
  propertyId: string;
  moveInDate: string;
  durationMonths: number;
  message?: string;
}

export interface CreateReviewInput {
  rentalRequestId: string;
  rating: number;
  comment?: string;
}
