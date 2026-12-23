# HomeFix

HomeFix is a telehealth and specialist care booking platform built for Customers, Providers, and clinic administrators. It streamlines specialist discovery, verified Provider profiles, transparent consultation fees, secure authentication, Stripe and Mobile Banking payments, and care coordination in one modern web application.

## Live Links & Repositories

- **Live Website:** https://HomeFix-health.vercel.app
- **Client Repository:** https://github.com/nahiyandev/HomeFix-client
- **Server Repository:** https://github.com/nahiyandev/HomeFix-server

### Demo Test Accounts

| Role            | Email                  | Password      |
| --------------- | ---------------------- | ------------- |
| Admin           | `admin@HomeFix.com`   | `Admin@1234`  |
| Provider/Operator | `Provider@HomeFix.com`  | `Provider@1234` |
| Customer         | `Customer@HomeFix.com` | `Customer@1234`|

## Tech Stack

- **Framework:** Next.js (App Router)
- **Language:** TypeScript (strict mode)
- **Styling:** Tailwind CSS v4 & shadcn/ui (teal telehealth palette)
- **Notifications:** Sonner toasts
- **Animations:** Framer Motion
- **Icons:** Lucide React

## Features & Pages

### Navigation, Theme & Footer

- **Sticky Navbar:** Features **Clinics & Departments** (`/departments` redirects to `/#departments`), Find Specialists, How It Works, AI Health Assistant, Notification Bell, and a persistent Light/Dark theme toggle (`localStorage`, zero-flash startup).
- **Role-Aware User Menu:** Displays **Schedule Queue** for Provider/Operator accounts (or **My Bookings** for Customers/admins), **Profile Settings** across all roles, and an accessible Logout confirmation dialog.
- **Footer:** Includes quick links, platform disclaimer, and **Social Links** (including the X logo, Facebook, LinkedIn, and YouTube) — rendering icons only for real URLs configured in Admin Settings.

### Home Page (`/`)

- **Hero Banner & Live Consultation Card:** Animated telehealth hero with specialty/city search plus a tabbed Live Consultation panel (live available Providers carousel, quick AI triage link, and real platform trust metrics).
- **Featured Medical Specialists:** Top-rated verified Providers loaded live from `GET /api/Providers/featured`.
- **Browse by Department:** Dynamic department cards loaded from `GET /api/departments` (distinct specialties of verified Providers with live specialist counts and honest empty state).
- **How HomeFix Works:** Four-step overview from discovering a Provider to completing a consultation.
- **Trust Metrics & Customer Feedback:** Live platform counts from `GET /api/analytics/public` paired with paginated real Customer reviews from `GET /api/reviews/public` (the feedback section stays hidden until real reviews exist).

### Public Pages

- **Find Specialists (`/Providers`):** Server-driven search, department filter, city/location filter, fee range (`minFee` / `maxFee`), URL-synced sorting (`rating-desc`, `fee-asc`, `fee-desc`, `createdAt-desc`), and server-side pagination with loading skeletons and empty states.
- **Specialist Profile & Booking (`/Providers/[id]`):** Verified Provider details including BMDC license badge, department, clinic, location, consultation fee, live aggregated rating (`"No ratings yet"` until reviewed), biography, real **Customer Reviews** (`GET /api/Providers/:id/reviews`), and a 3-step booking flow supporting **Stripe (Card)** and **Mobile Banking (bKash, Nagad, Rocket)** checkout.
- **Payment Options (Mobile Banking & Stripe):**
  - **Mobile Banking:** Choose **bKash**, **Nagad**, or **Rocket**, review the consultation fee and receiving number (configured via Admin Settings, or `01XXXXXXXXX` placeholder when unset), enter the Transaction ID (TrxID) and 11-digit sender number, and click **Confirm Payment** to mark the Booking `Paid` and `Confirmed`.
  - **Stripe (Card):** Redirects to Stripe Checkout for card payment and verifies live booking status on return.
- **Payment Return Pages (`/payment/success`, `/payment/fail`, `/payment/cancel`):** End-to-end checkout return pages that verify real Booking status from `GET /api/Bookings/:id` with downloadable PDF invoices on success or clear retry actions on failure/cancellation.
- **AI Health Assistant (`/ai-assistant`):** Accessible directly from the navbar. Signed-in users describe symptoms in plain language (or tap quick-start chips) to receive structured, non-diagnostic Gemini guidance (summary, possible areas, safe self-care steps, warning signs, urgent-care warning when emergency signs are present, and a persistent disclaimer) paired with verified specialist cards linking directly into slot booking.
- **About (`/about`):** Features **Our Mission** and **Our Vision**, a full **Our Clinical Standards** section (Provider verification, data privacy & access control, secure payment processing, qualified specialists), **Healthcare Advisory Team** (when configured in Admin Settings) or **"How We Verify Providers"** (BMDC submission, admin approval, verified badge), and **Partner Medical Centers** (shown only when real partners are configured).
- **Contact (`/contact`):** Support contact form (`name`, `email`, `subject`, `message`) backed by `POST /api/contact`, **Emergency Helpline (999)** (Bangladesh National Emergency Service), **Support Hotline** (shown when set in Admin Settings), and an **interactive Google Map** (shown only when the office address is configured in Admin Settings).
- **Auth (`/login`, `/register`):** Email/password authentication, Customer or Provider/Operator registration with inline validation, optional **Medical License Document** upload (image or PDF) for Providers, and Google Identity Services sign-in.

### Authenticated Profile & Avatar Upload (`/profile`)

- Protected by `ProtectedRoute` — unauthenticated visits redirect to `/login`.
- Users can update their name, phone number, bio, and avatar photo (`PUT /api/users/profile`).
- Operators (Providers) can also manage their department, clinic, consultation fee, location, experience years, and BMDC license number.
- Selecting an image (JPEG, PNG, WebP, or GIF up to 2 MB) uploads through `POST /api/upload/avatar` (ImgBB-backed), previews immediately, and syncs the updated avatar and name in the sticky navbar right after saving.

### Customer Dashboard (`/dashboard/Customer`)

All dashboard views are protected by role-aware route guards (`ProtectedRoute`) and display live API data with honest empty states when no records exist yet:

- **Role Redirect (`/dashboard`):** Automatically routes signed-in users to their role-specific workspace (`/dashboard/Customer`, `/dashboard/operator`, or `/dashboard/admin`), preventing cross-role access.
- **Customer Overview (`/dashboard/Customer`):** Four live metric cards (Upcoming Visits, Completed Visits, Total Spent in Taka, Cancelled), prominent Next Upcoming Booking card with hold countdown, Join Google Meet button, inline Stripe/Mobile Banking Pay Now drawer, 30-day activity chart, and recent payments.
- **My Bookings (`/dashboard/Customer/Bookings`):** Responsive table and mobile cards with search, pagination, status tabs (`Pending`, `Confirmed`, `In-Progress`, `Completed`, `Cancelled`), attendance badge, Stripe & Mobile Banking Pay Now, Google Meet join button for online visits, downloadable **Invoice PDF**, **Download Notes (PDF)** on completed visits, cancellation for pending visits, and an inline **Review** form (`POST /api/reviews`).
- **Payment History (`/dashboard/Customer/payments`):** Transaction table displaying date, TrxID/transaction ID, sender number (for Mobile Banking), branded method badge (`Stripe`, `bKash`, `Nagad`, `Rocket`), amount in Taka, status badge, and **Download Invoice** button for every paid consultation.
- **Provider Wishlist (`/dashboard/Customer/wishlist`):** Persistent saved-specialists list backed by MongoDB with one-click booking links.

### Operator (Provider) Dashboard (`/dashboard/operator`)

Guarded by `ProtectedRoute` (`allowedRoles={["operator"]}`), so Customers and admins cannot view Provider data:

- **Operator Overview (`/dashboard/operator`):** Live MongoDB-aggregated metrics (Total Bookings, Completed, Total Revenue in Taka, Average Rating, Total Customers), Today's Slot Availability bar, Today's Schedule Timeline with quick status transitions (`Confirm` → `Start Consultation` → `Mark Completed`) and Google Meet controls, and 30-day revenue/bookings charts.
- **My Slots (`/dashboard/operator/slots`):** Create, edit, and delete consultation slots with client & server overlap validation; booked slots are locked (`"Booked — cannot edit or delete"`).
- **Schedule Queue / My Bookings (`/dashboard/operator/Customers`):** Searchable, paginated Bookings table with status filters (`All`, `Pending`, `Confirmed`, `In-Progress`, `Completed`, `Cancelled`), strict workflow buttons (**Confirm**, **Start Consultation** for `Confirmed` → `In-Progress`, **Mark Completed** for `In-Progress` → `Completed`), **Attendance Marking** (**Present** / **Absent** toggle on every Booking), Google Meet link editor/join controls, digital prescription composer, printable prescription view, and **Download Notes (PDF)**.
- **Earnings (`/dashboard/operator/earnings`):** Total revenue, monthly revenue, completed consultations, average rating, and a daily breakdown with honest empty states.

### Admin Dashboard (`/dashboard/admin`)

Guarded by `ProtectedRoute` (`allowedRoles={["admin"]}`), so Customers and operators never see platform administration data:

- **Admin Overview (`/dashboard/admin`):** Global MongoDB-aggregated metrics (Total Users & role breakdown, Verified Providers, Pending Verifications, Total & Active Bookings, Unpaid Bookings, Total Revenue in Taka), verification progress bar, 30-day revenue/bookings chart, Top Specialties, and quick Approve/Reject verification queue.
- **Provider Verification (`/dashboard/admin/verification`):** Searchable queue of pending Providers displaying BMDC license number, clinic details, and the admin-only **License Document** (image preview or PDF download link, or `"Not provided"`) before Approve or Reject (with reason).
- **User Management (`/dashboard/admin/users`):** Paginated directory of all accounts with role filter and search, role management (with inline confirmation and self-protection), and Suspend/Reactivate toggles.
- **Departments & Bookings (`/dashboard/admin/departments`, `/dashboard/admin/bookings`):** Manage active medical departments and inspect platform-wide Bookings across all statuses including `In-Progress`.
- **Transaction Audit (`/dashboard/admin/transactions`):** Filterable, paginated platform-wide payment audit table with Gateway filters (**All / Stripe / Mobile Banking** with **bKash / Nagad / Rocket** sub-filters) and status filters, displaying gateway badge, TrxID, and sender number.
- **Site Settings (`/dashboard/admin/settings`):** Configure official `officeAddress`, `officePhone`, `supportPhone` (Contact Support Hotline), `officeEmail`, Mobile Banking receiving numbers (`bkashNumber`, `nagadNumber`, `rocketNumber`), Footer social links (`xUrl`, `facebookUrl`, `linkedinUrl`, `youtubeUrl`), and optional About page advisory team & partner medical centers.
- **Contact Messages (`/dashboard/admin/contacts`):** Paginated inbox of all support messages submitted through `/contact`, backed by `GET /api/admin/contacts`.

## Authentication & Session Persistence

- On login or registration, the 7-day JWT returned by the API is stored in `localStorage` under `HomeFix_token`.
- Every outgoing API request automatically attaches `Authorization: Bearer <token>`.
- On page load or refresh, `AuthProvider` calls `GET /api/auth/me` to restore the active user session and clears invalid or expired tokens automatically.
- Navigating to `/profile` or any `/dashboard/*` URL while logged out automatically redirects to `/login`.

## Getting Started

### Prerequisites

- Node.js 20+
- npm
- Running `HomeFix-server` API (default `http://localhost:5000`)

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

1. Import `nahiyandev/HomeFix-client` in Vercel (Next.js preset).
2. Configure environment variables in Vercel Project Settings:
   - `NEXT_PUBLIC_API_URL` — `https://HomeFix-server.vercel.app`
   - `NEXT_PUBLIC_GOOGLE_CLIENT_ID` — Google OAuth Web Client ID (with `http://localhost:3000` and `https://HomeFix-health.vercel.app` added to Authorized JavaScript origins)
3. Deploy to `https://HomeFix-health.vercel.app`.

## Test Credentials

Seed these 3 login test accounts and the default departments in `HomeFix-server` using `npm run seed` (the test Provider account starts unverified until approved by Admin, keeping the public directory 100% dynamic):

| Role            | Email                  | Password      |
| --------------- | ---------------------- | ------------- |
| Admin           | `admin@HomeFix.com`   | `Admin@1234`  |
| Provider/Operator | `Provider@HomeFix.com`  | `Provider@1234` |
| Customer         | `Customer@HomeFix.com` | `Customer@1234`|

## Challenge Verification

Live end-to-end verification records for role-based JWT middleware, atomic double-booking prevention, MongoDB aggregation analytics, and server-side specialist search/pagination are documented in the **Challenge Verification** section of the [HomeFix-server README](https://github.com/nahiyandev/HomeFix-server#challenge-verification).
