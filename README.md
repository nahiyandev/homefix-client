# SafeCare

SafeCare is a telehealth and specialist care booking platform built for patients, doctors, and clinic administrators. It streamlines specialist discovery, verified doctor profiles, transparent consultation fees, secure authentication, and care coordination in one modern web application.

## Live Links & Repositories

- **Live Website:** https://safecare-health.vercel.app
- **Client Repository:** https://github.com/nahiyandev/safecare-client
- **Server Repository:** https://github.com/nahiyandev/safecare-server

### Demo Test Accounts

| Role            | Email                  | Password      |
| --------------- | ---------------------- | ------------- |
| Admin           | `admin@safecare.com`   | `Admin@1234`  |
| Doctor/Operator | `doctor@safecare.com`  | `Doctor@1234` |
| Patient         | `patient@safecare.com` | `Patient@1234`|

## Tech Stack

- **Framework:** Next.js (App Router)
- **Language:** TypeScript (strict mode)
- **Styling:** Tailwind CSS v4 & shadcn/ui (teal telehealth palette)
- **Notifications:** Sonner toasts
- **Animations:** Framer Motion
- **Icons:** Lucide React

## Features & Pages

### Home Page (`/`)

- **Hero Banner & Search:** Animated telehealth hero with specialty/city search redirecting directly to the filtered specialist directory.
- **Featured Medical Specialists:** Top-rated verified doctors loaded live from `GET /api/doctors/featured`.
- **Browse by Department:** Dynamic department cards loaded from `GET /api/departments` (distinct specialties of verified doctors with live specialist counts and honest empty state).
- **How SafeCare Works:** Four-step overview from discovering a doctor to completing a consultation.
- **Trust Metrics & Patient Feedback:** Live platform counts from `GET /api/analytics/public` paired with real patient reviews from `GET /api/reviews/public` (the feedback section stays hidden until real reviews exist).

### Public Pages

- **Find Specialists (`/doctors`):** Server-driven search, department filter, city/location filter, fee range (`minFee` / `maxFee`), sorting (`rating-desc`, `fee-asc`, `fee-desc`), and server-side pagination with loading skeletons and empty states.
- **Specialist Profile (`/doctors/[id]`):** Verified doctor details including BMDC license badge, department, clinic, location, consultation fee, live aggregated rating (`"No ratings yet"` until reviewed), biography, interactive slot booking (**Book & Pay** via SSLCommerz), and real **Patient Reviews** loaded from `GET /api/doctors/:id/reviews`.
- **Booking & Payment Status Pages (`/payment/success`, `/payment/fail`, `/payment/cancel`):** End-to-end checkout return pages that verify real appointment status from `GET /api/appointments/:id` (showing confirmed details on success, or clear unpaid/retry and pick-another-slot actions on failure or cancellation).
- **AI Health Assistant (`/ai-assistant`):** Accessible directly from the navbar. Signed-in users describe symptoms in plain language (or tap quick-start chips) to receive structured, non-diagnostic Gemini guidance (summary, general possible areas, safe self-care steps, warning signs, urgent-care warnings when emergency signs are present, and a persistent disclaimer) paired with verified specialist cards linking directly into the slot booking flow.
- **About (`/about`):** Platform overview, mission, and who SafeCare serves.
- **Contact (`/contact`):** Support contact form (`name`, `email`, `subject`, `message`) backed by `POST /api/contact` with real API confirmation/error toasts.
- **Auth (`/login`, `/register`):** Email/password auth, Patient or Doctor/Operator registration with inline validation, and Google Identity Services sign-in.

### Authenticated Profile & Avatar Upload (`/profile`)

- Protected by `ProtectedRoute` — unauthenticated visits redirect to `/login`.
- Users can update their name, phone number, bio, and avatar photo (`PUT /api/users/profile`).
- Operators (Doctors) can also manage their department, clinic, consultation fee, location, and license number.
- Selecting an image (JPEG, PNG, WebP, or GIF up to 2 MB) uploads through `POST /api/upload/avatar` (ImgBB-backed), previews immediately, and syncs the updated avatar and name in the sticky navbar right after saving.

### Patient Dashboard (`/dashboard/patient`)

All dashboard views are protected by role-aware route guards (`ProtectedRoute`) and display live API data with honest empty states when no records exist yet:

- **Role Redirect (`/dashboard`):** Automatically routes signed-in users to their role-specific workspace (`/dashboard/patient`, `/dashboard/operator`, or `/dashboard/admin`), preventing operators or admins from viewing patient data.
- **Patient Overview (`/dashboard/patient`):** Four live metric cards computed from API data (Upcoming Appointments, Completed Appointments, Total Spent in Taka, Cancelled Appointments), next upcoming appointment summary, and recent payments list.
- **My Appointments (`/dashboard/patient/appointments`):** Split into Upcoming (`Pending` / `Confirmed`) and Completed & Cancelled history with color-coded status and payment badges, instant cancellation for `Pending` and `Confirmed` appointments, and an inline **Leave a Review** form for `Completed` appointments (`POST /api/reviews`).
- **Payment History (`/dashboard/patient/payments`):** Transaction table displaying date, transaction ID, payment method, amount in Taka, status badge, and a **Download Invoice** button for every paid consultation (also available on paid appointments and payment confirmation).
- **Doctor Wishlist (`/dashboard/patient/wishlist`):** Persistent saved-specialists list backed by MongoDB — patients can save or remove doctors from any doctor card, specialist profile, or directly inside the dashboard with one-click Book links.
- **Light / Dark Theme Toggle:** Persistent sun/moon theme toggle in the sticky navbar (`localStorage`, light default, zero-flash startup script) styled across every public, auth, AI, and dashboard page.

### Operator (Doctor) Dashboard (`/dashboard/operator`)

Guarded by `ProtectedRoute` (`allowedRoles={["operator"]}`), so patients and admins cannot view doctor data:

- **Operator Overview (`/dashboard/operator`):** Live MongoDB-aggregated metrics (Total Appointments, Completed Consultations, Total Revenue in Taka, Average Rating, Total Patients), today's appointments with quick Confirm/Complete actions, and the next 3 upcoming slots.
- **My Slots (`/dashboard/operator/slots`):** Create, edit, and delete consultation slots with client & server overlap validation; booked slots are locked (`"Booked — cannot edit or delete"`).
- **Patient Queue (`/dashboard/operator/patients`):** Incoming appointments grouped by date with status filters, Confirm (`Pending` → `Confirmed`) and Mark Completed (`Confirmed` → `Completed`) actions, plus an inline digital prescription composer and printable on-screen prescription card for completed visits.
- **Earnings (`/dashboard/operator/earnings`):** Total revenue, monthly revenue, completed consultations, average rating, and a daily breakdown of completed paid visits with honest empty states.

### Admin Dashboard (`/dashboard/admin`)

Guarded by `ProtectedRoute` (`allowedRoles={["admin"]}`), so patients and operators never see platform administration data:

- **Admin Overview (`/dashboard/admin`):** Global MongoDB-aggregated metrics (Total Users & role breakdown, Verified Doctors, Pending Verifications, Total & Active Appointments, Total Revenue in Taka), Top Specialties list, and recent pending verifications with quick Approve/Reject actions.
- **Doctor Verification (`/dashboard/admin/verification`):** Searchable queue of pending operators with full license and clinic details, Approve action (immediately publishes the specialist to `/doctors`), and Reject action with inline reason input.
- **User Management (`/dashboard/admin/users`):** Paginated directory of all accounts with role filter and search, role management (with inline second confirmation before promoting to Admin and self-protection on the admin's own row), and Suspend/Reactivate toggles.
- **Transaction Audit (`/dashboard/admin/transactions`):** Filterable, paginated platform-wide payment audit table showing honest empty states before payments occur.
- **Contact Messages (`/dashboard/admin/contacts`):** Paginated inbox of all support messages submitted through `/contact`, backed by `GET /api/admin/contacts`.

## Authentication & Session Persistence

- On login or registration, the 7-day JWT returned by the API is stored in `localStorage` under `safecare_token`.
- Every outgoing API request automatically attaches `Authorization: Bearer <token>`.
- On page load or refresh, `AuthProvider` calls `GET /api/auth/me` to restore the active user session and clears invalid or expired tokens automatically.
- Navigating to `/profile` or any `/dashboard/*` URL while logged out automatically redirects to `/login`.

## Getting Started

### Prerequisites

- Node.js 20+
- npm
- Running `safecare-server` API (default `http://localhost:5000`)

### Local Setup

1. Clone the repository and install dependencies:

   ```bash
   npm install
   ```

2. Create a `.env.local` file from `.env.local.example` and configure the environment variables:

   ```bash
   cp .env.local.example .env.local
   ```

3. Run the development server:

   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Deployment (Vercel)

1. Import `nahiyandev/safecare-client` in Vercel (Next.js preset).
2. Configure environment variables in Vercel Project Settings:
   - `NEXT_PUBLIC_API_URL` — `https://safecare-server.vercel.app`
   - `NEXT_PUBLIC_GOOGLE_CLIENT_ID` — Google OAuth Web Client ID (with `http://localhost:3000` and `https://safecare-health.vercel.app` added to Authorized JavaScript origins)
3. Deploy to `https://safecare-health.vercel.app`.

## Test Credentials

Seed these 3 login test accounts and the default departments in `safecare-server` using `npm run seed` (the test doctor account starts unverified until approved by Admin, keeping the public directory 100% dynamic):

| Role            | Email                  | Password      |
| --------------- | ---------------------- | ------------- |
| Admin           | `admin@safecare.com`   | `Admin@1234`  |
| Doctor/Operator | `doctor@safecare.com`  | `Doctor@1234` |
| Patient         | `patient@safecare.com` | `Patient@1234`|

## Challenge Verification

Live end-to-end verification records for role-based JWT middleware, atomic double-booking prevention, MongoDB aggregation analytics, and server-side specialist search/pagination are documented in the **Challenge Verification** section of the [safecare-server README](https://github.com/nahiyandev/safecare-server#challenge-verification).
