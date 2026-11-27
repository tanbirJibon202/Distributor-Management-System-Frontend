# DMS — Distributor Management System · Frontend

The Next.js frontend for **DMS**, a system of record for FMCG and pharmaceutical distributors that sell on credit. A field sales representative takes orders at the shop counter, stock is reserved at their branch, credit limits are enforced live, a branch manager approves and dispatches, and collections settle through **bKash**.

It consumes the [DMS backend](https://github.com/tanbirJibon202/Distributor-Management-System) (B7A6) — every screen reads live data from that API; there is no mock data.

| | |
|---|---|
| **Live frontend** | https://distributor-management-system-front.vercel.app |
| **Live API** | https://distributor-management-system-seven.vercel.app/api/v1 |
| **API docs** | https://documenter.getpostman.com/view/50682868/2sBYAxRW3V |

## Demo accounts

The login page has one-click **Demo login** buttons for all three roles.

| Role | Email | Password | Lands on |
|---|---|---|---|
| Super Admin | `tanbirahamed202@gmail.com` | `DmsSuperAdmin@2026` | `/admin` |
| Branch Manager | `manager.dhaka@dms.com` | `Manager123!` | `/manager` |
| Field SR | `sr1@dms.com` | `FieldSr123!` | `/sr` |

> The manager and SR accounts must exist in the deployed database — run `npm run seed:demo` in the backend once (see [Deployment](#deployment)). The API allows **5 sign-ins per 15 minutes per network**, so rapid role-switching can hit that limit.

## Stack

| Concern | Choice |
|---|---|
| Framework | Next.js 16 App Router, React 19, TypeScript (strict, no `any`) |
| Styling & UI | Tailwind CSS v4, shadcn/ui (Radix primitives), Lucide icons, light & dark themes |
| Server state | TanStack Query — caching, keep-previous-data pagination, optimistic updates |
| Client state | Zustand — sidebar preference, persisted order-wizard draft |
| Forms | React Hook Form + Zod, schemas mirroring the backend's validation |
| Auth | Backend JWTs stored as cookies on this domain; `proxy.ts` route guards |
| Charts | Recharts, lazy-loaded, with a table view for every trend chart |
| Payments | bKash tokenized checkout (sandbox), verified server-side |
| Notifications | Sonner toasts |

## Roles and what each sees

| | Super Admin | Branch Manager | Field SR |
|---|---|---|---|
| Dashboard | Network revenue, dues, low stock, order flow | Approval queue, low stock, branch sales | Own sales, collections, latest orders |
| Orders | All branches; change status | Own branch; approve / dispatch / deliver / cancel | Own orders; **take orders (wizard)**; collect via bKash |
| Inventory | All branches, branch filter; adjust | Own branch; adjust | Own branch; read-only |
| Retailers | Create, remove | Create, remove | Read credit status |
| Products | Create, edit, photo upload, remove | Read | Read |
| Users, branches, audit log | ✔ | — | — |
| Register staff | Any branch | Own branch | — |

Role rules are enforced three times: in `src/proxy.ts` before a page renders, in the UI (`useRole`, `<RoleGate>`, per-role navigation), and by the API on every request.

## Pages (27 + utility)

```
Public       /  /features  /how-it-works  /about  /contact
Auth         /login (one-click demo)  /activate (register: confirm email OTP)
             /forgot-password  /reset-password
Super admin  /admin  /admin/users  /admin/branches  /admin/audit-logs
Manager      /manager
Field SR     /sr  /sr/new-order (3-step wizard)
Shared       /orders  /orders/[id]  /products  /inventory  /retailers
             /profile  /staff/register (admin + manager)
Payment      /payment/callback  /payment/success  /payment/cancel
Utility      not-found.tsx  error.tsx  (dashboard)/error.tsx  global-error.tsx
             robots.txt  sitemap.xml  opengraph-image
```

Every data page has a `loading.tsx` skeleton shaped like the real content, an empty state, and an error state with retry.

## Architecture

```
src/
  proxy.ts                 route guards + silent token refresh (Next 16's middleware)
  app/
    (public)/              marketing pages — static, prerendered
    (auth)/                login, activation, password reset
    (dashboard)/           role workspaces; layout reads the session behind Suspense
    payment/               bKash return, success, cancel
    api/auth/              session + refresh route handlers (cookie management)
  components/
    ui/                    shadcn/ui primitives
    shared/                DataTable, StatCard, StatusBadge, SearchInput, PaginationBar,
                           ConfirmDialog, ImageUploadDialog, EmptyState, FormField …
    dashboard/ orders/ products/ inventory/ retailers/ admin/ charts/ site/ …
  hooks/                   useUrlState, useDebounce, useDebouncedInput, queries/*
  lib/                     api client & services, auth, Zod schemas, formatting
  stores/                  Zustand stores
```

### Server vs Client Components

Server Components are the default. Pages are Server Components that read the session from the cookie and decide headings, role-specific actions and copy; only the interactive part (a table, a form, a chart) is a Client Component. The public site is fully static apart from the header's *Sign in / Dashboard* button, which reads the cookie and streams in behind `<Suspense>` — a direct use of **Cache Components** and **Partial Prerendering** (`◐` in the build output).

### Authentication

1. The browser posts credentials **directly to the API**, so the backend's per-IP rate limit counts the real visitor instead of this server.
2. The returned tokens go to `POST /api/auth/session`, which stores them as cookies on this domain: the 15-minute access token (`dms_at`, read by the API client as a Bearer token) and the 7-day refresh token (`dms_rt`, **httpOnly** — JavaScript never sees it). Same-origin is enforced to prevent login CSRF.
3. `proxy.ts` decodes the access token (and verifies it when `JWT_ACCESS_SECRET` is set), redirects unauthenticated visitors to `/login?next=…`, sends a role away from another role's pages, and silently renews an expired access token from the refresh cookie.
4. On a 401, the API client calls `/api/auth/refresh` once — concurrent 401s share a single refresh — and retries.
5. Sign-out calls the API's logout (which bumps `tokenVersion`, revoking every copy of the token) and clears the cookies.

### Data fetching & state

- TanStack Query with a key factory (`lib/api/query-keys.ts`) so invalidation is a prefix match.
- **Optimistic updates** for order status changes and stock adjustments, with rollback on failure.
- Every filter, sort, search and page lives in the URL via `useUrlState` (`useSearchParams`) — views are bookmarkable and survive Back.
- Query errors raise one deduplicated toast; mutation errors toast unless marked silent.
- Zustand holds the sidebar preference (localStorage) and the order-wizard draft (sessionStorage), rehydrated after mount to avoid hydration mismatches.

### Forms

All forms use React Hook Form + Zod (`lib/validations.ts`), mirroring the backend's schemas — money to two decimals, 6-digit OTPs, role/branch rules, duplicate-product checks. Server-side field errors (`errors[]`) are mapped back onto fields. The **order wizard** is the multi-step workflow: shop (with live credit) → products (validated against branch stock) → review (discount, credit-limit check) → submit.

### Payments (bKash)

1. *Pay with bKash* on an order calls `POST /payments/initiate` and redirects to the bKash checkout.
2. bKash returns the payer to `/payment/callback?paymentID=…&status=…` (the backend's `BKASH_CALLBACK_URL` must point here).
3. That page forwards the result to the backend, which **executes/queries the payment with bKash itself** before crediting anything, then redirects to `/payment/success` or `/payment/cancel`.
4. A checkout abandoned mid-way can be settled from the order page with *Check status with bKash*. Managers can refund settled payments with a written reason.

### Performance

`next/image` for product photos and avatars (Cloudinary remote pattern, AVIF/WebP), Recharts loaded with `next/dynamic` only on dashboards, `optimizePackageImports` for icon/chart/date libraries, debounced search, `keepPreviousData` to avoid table flashes, and route-level `loading.tsx` streaming.

## Running locally

```bash
npm install
cp .env.example .env.local     # defaults point at the live API
npm run dev                    # http://localhost:3000
```

`http://localhost:3000` is already in the live API's CORS allowlist.

```bash
npm run lint
npm run build
```

## Deployment

**Frontend (Vercel):** import the repository, set the variables from `.env.example` (at minimum `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_APP_URL`), deploy.

**Backend — required once the frontend URL exists:**

| Backend env var | Set to |
|---|---|
| `CORS_ORIGINS` | add the frontend URL, e.g. `https://dms-frontend.vercel.app` |
| `BKASH_CALLBACK_URL` | `https://<frontend>/payment/callback` |

Then redeploy the backend and seed the demo accounts into its database once:

```bash
# in the backend repository, with its .env (JWT secrets etc.) present
DATABASE_URL="<production database url>" npm run seed:demo
```
