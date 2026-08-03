# API Integration Map

**Backend base URL:** `https://rent-nest-l2-b7-a4.vercel.app/api`  
(Configured via `NEXT_PUBLIC_API_URL`)

All responses follow:

```json
{ "success": true|false, "message": "...", "data": { ... } }
```

Errors are surfaced via **Sonner toasts** and **inline form errors** (React Hook Form + Zod).

---

## Auth

| Frontend | Method | Endpoint | Component / Page |
|----------|--------|----------|------------------|
| Register | `POST` | `/auth/register` | `app/auth/register/page.tsx` |
| Login | `POST` | `/auth/login` | `app/auth/login/page.tsx` |
| Current user | `GET` | `/auth/me` | `lib/api.ts` → `authApi.me` |

JWT stored in cookie (`token`) + Zustand. Middleware reads cookie for route protection.

---

## Properties (Public)

| Frontend | Method | Endpoint | Component / Page |
|----------|--------|----------|------------------|
| List / filter | `GET` | `/properties?city=&type=&minPrice=&maxPrice=&page=&limit=` | `app/properties/page.tsx`, `app/page.tsx` |
| Detail | `GET` | `/properties/:id` | `app/properties/[id]/page.tsx` |
| Categories | `GET` | `/categories` | `propertiesApi.categories` |

---

## Tenant – Rentals & Reviews

| Frontend | Method | Endpoint | Component / Page |
|----------|--------|----------|------------------|
| Submit request | `POST` | `/rentals` | `app/properties/[id]/page.tsx` |
| My requests | `GET` | `/rentals` | `app/dashboard/tenant/page.tsx` |
| Request detail | `GET` | `/rentals/:id` | `app/dashboard/tenant/requests/[id]/pay/page.tsx` |
| Leave review | `POST` | `/reviews` | `app/dashboard/tenant/page.tsx` |

---

## Payments (Stripe – real Checkout, not simulated)

| Frontend | Method | Endpoint | Component / Page |
|----------|--------|----------|------------------|
| Create Checkout Session | `POST` | `/payments/create` `{ rentalRequestId }` | `app/dashboard/tenant/requests/[id]/pay/page.tsx` → redirects to Stripe |
| Confirm after redirect | `POST` | `/payments/confirm` `{ sessionId }` | `app/payment/success/page.tsx` |
| Payment history | `GET` | `/payments` | `app/dashboard/tenant/page.tsx` |
| Payment detail | `GET` | `/payments/:id` | `paymentsApi.get` |

**Success URL:** `/payment/success?session_id=...`  
**Cancel URL:** `/payment/cancel`

---

## Landlord

| Frontend | Method | Endpoint | Component / Page |
|----------|--------|----------|------------------|
| My properties | `GET` | `/landlord/properties` | `app/dashboard/landlord/page.tsx` |
| Create property | `POST` | `/landlord/properties` | `app/dashboard/landlord/properties/new/page.tsx` |
| Update property | `PUT` | `/landlord/properties/:id` | `app/dashboard/landlord/properties/[id]/edit/page.tsx` |
| Delete property | `DELETE` | `/landlord/properties/:id` | `app/dashboard/landlord/page.tsx` |
| Incoming requests | `GET` | `/landlord/requests` | `app/dashboard/landlord/requests/page.tsx` |
| Approve / Reject | `PATCH` | `/landlord/requests/:id` `{ status }` | `app/dashboard/landlord/requests/page.tsx` |

---

## Admin

| Frontend | Method | Endpoint | Component / Page |
|----------|--------|----------|------------------|
| All users | `GET` | `/admin/users` | `app/dashboard/admin/page.tsx` |
| Ban / Unban | `PATCH` | `/admin/users/:id` `{ status: "ACTIVE" \| "BANNED" }` | `app/dashboard/admin/page.tsx` |
| All properties | `GET` | `/admin/properties` | `app/dashboard/admin/page.tsx` |
| All rentals | `GET` | `/admin/rentals` | `app/dashboard/admin/page.tsx` |
| Create category | `POST` | `/admin/categories` | `adminApi.createCategory` |

---

## Error Handling Strategy

1. **`ApiError` class** (`lib/api.ts`) – normalizes HTTP + API body errors.
2. **Toasts** – `toast.error(message)` on mutation/query failures (Sonner).
3. **Inline form errors** – Zod + React Hook Form `errors` on auth, property, request, review forms.
4. **Error Boundary** – `app/error.tsx` for unexpected client errors.
5. **Empty / loading states** – skeletons and empty cards on all data pages.

---

## Admin test credentials

```
Email:    admin@gmail.com
Password: admin123
```

Seeded by the backend. Role: `ADMIN`.
