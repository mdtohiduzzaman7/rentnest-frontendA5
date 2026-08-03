# RentNest Frontend 🏠

Modern Next.js (App Router) frontend for the **RentNest** rental property marketplace.

Consumes the [RentNest Backend API](https://github.com/mdtohiduzzaman7/RentNest_L2B7A4).

**Live Backend:** https://rent-nest-l2-b7-a4.vercel.app

---

## Features

### Public
- Responsive property grid with optimized images
- Advanced search & filters (city, type, price range)
- Property details page with image gallery & request CTA
- Loading skeletons & error states

### Tenant
- Register / Login with validation
- Submit rental requests
- Pay via Stripe Checkout (`/payment/success` & `/payment/cancel`)
- Dashboard: request history, payment history, leave reviews

### Landlord
- Dashboard overview (properties, pending requests, earnings)
- Create / edit / delete property listings (image URLs)
- Approve / Reject incoming requests (optimistic UI + toasts)

### Admin
- Platform stats
- User management table with Ban / Unban
- Role-based route protection via **Next.js Middleware**

---

## Tech Stack

| Layer        | Technology                          |
|--------------|-------------------------------------|
| Framework    | Next.js 14 (App Router)             |
| Language     | TypeScript                          |
| Styling      | Tailwind CSS                        |
| Forms        | React Hook Form + Zod               |
| Server state | TanStack Query                      |
| Client state | Zustand (auth)                      |
| Auth         | JWT in cookies + Middleware         |
| Payments     | Stripe Checkout (redirect)          |
| Notifications| Sonner                              |

---

## Getting Started

```bash
# 1. Install
npm install

# 2. Configure env
cp .env.example .env.local
# Set NEXT_PUBLIC_API_URL to your backend (default points to the live Vercel deployment)

# 3. Run
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Demo Accounts

| Role     | Email                   | Password    |
|----------|-------------------------|-------------|
| Tenant   | tenant@rentnest.com     | tenant123   |
| Landlord | landlord@rentnest.com   | landlord123 |
| Admin    | admin@gmail.com         | admin123    |

*(These match the backend seed data.)*

---

## Project Structure

```
src/
├── app/                    # App Router pages
│   ├── auth/               # login, register
│   ├── properties/         # list + [id]
│   ├── dashboard/
│   │   ├── tenant/         # requests, pay
│   │   ├── landlord/       # properties, requests
│   │   └── admin/          # users, stats
│   └── payment/            # success, cancel
├── components/             # UI + feature components
├── lib/                    # api client, utils
├── store/                  # Zustand auth store
├── types/                  # shared TypeScript types
└── middleware.ts           # route protection
```

---

## Status Badges (UI)

| Status       | Color   |
|--------------|---------|
| PENDING      | Amber   |
| APPROVED / PAYMENT_DUE | Blue |
| REJECTED     | Red     |
| ACTIVE       | Green   |
| COMPLETED    | Gray    |

---

Built for the RentNest frontend assignment.
