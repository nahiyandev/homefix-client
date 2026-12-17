# SafeCare

SafeCare is a telehealth and specialist care booking platform built for patients, doctors, and clinic administrators. It streamlines specialist discovery, verified doctor profiles, transparent consultation fees, secure authentication, and care coordination in one modern web application.

## Live URL

- **Production Site:** `TBD (Deployment pending)`
- **Production API:** `TBD (Deployment pending)`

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
- **Browse by Department:** Six department cards (Cardiology, Neurology, Pediatrics, Dermatology, Orthopedics, General Medicine) linked to filtered directory views.
- **How SafeCare Works:** Four-step overview from discovering a doctor to completing a consultation.
- **Trust Metrics & Patient Feedback:** Database-backed platform metrics paired with an interactive patient testimonial slider.

### Public Pages

- **Find Specialists (`/doctors`):** Server-driven search, department filter, city/location filter, fee range (`minFee` / `maxFee`), sorting (`rating-desc`, `fee-asc`, `fee-desc`), and server-side pagination with loading skeletons and empty states.
- **Specialist Profile (`/doctors/[id]`):** Verified doctor details including BMDC license badge, department, clinic, location, consultation fee, rating, and biography.
- **About (`/about`):** Platform overview, mission, and who SafeCare serves.
- **Contact (`/contact`):** Support ticket request form with toast feedback, hotline & 24/7 emergency helpline (`999`), and an embedded Dhaka location map.
- **Auth (`/login`, `/register`):** Email/password auth, Patient or Doctor/Operator registration with inline validation, and Google Identity Services sign-in.

### Authenticated Profile & Avatar Upload (`/profile`)

- Protected by `ProtectedRoute` — unauthenticated visits redirect to `/login`.
- Users can update their name, phone number, bio, and avatar photo (`PUT /api/users/profile`).
- Operators (Doctors) can also manage their department, clinic, consultation fee, location, and license number.
- Selecting an image (JPEG, PNG, WebP, or GIF up to 2 MB) uploads through `POST /api/upload/avatar` (ImgBB-backed), previews immediately, and syncs the updated avatar and name in the sticky navbar right after saving.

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

## Test Credentials

Seed these accounts (plus 5 additional verified specialists) in `safecare-server` using `npm run seed`:

| Role            | Email                  | Password      |
| --------------- | ---------------------- | ------------- |
| Admin           | `admin@safecare.com`   | `Admin@1234`  |
| Doctor/Operator | `doctor@safecare.com`  | `Doctor@1234` |
| Patient         | `patient@safecare.com` | `Patient@1234`|
