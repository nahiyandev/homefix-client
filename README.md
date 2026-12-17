# SafeCare

SafeCare is a telehealth and specialist care booking platform built for patients, doctors, and clinic administrators. It streamlines specialist discovery, online consultations, appointment scheduling, secure payments, and care coordination in one modern web application.

## Live URL

- **Production Site:** `TBD (Deployment pending)`
- **Production API:** `TBD (Deployment pending)`

## Tech Stack

- **Framework:** Next.js (App Router)
- **Language:** TypeScript (strict mode)
- **Styling:** Tailwind CSS v4 & shadcn/ui
- **Notifications:** Sonner toasts
- **Animations:** Framer Motion
- **Icons:** Lucide React

## Features

- Project setup with Next.js App Router, TypeScript strict mode, Tailwind CSS v4, and shadcn/ui
- Email/password authentication and Google Identity Services sign-in (`/login`, `/register`)
- Role-aware registration (`patient` and `operator` only; admin self-registration blocked)
- Persistent JWT session management via `AuthContext` and `localStorage`
- Protected `/dashboard/*` route guard redirecting unauthenticated visitors to `/login`

## Authentication & Session Persistence

- **Auth Pages:**
  - `/login` — Sign in with email and password or Google Identity Services.
  - `/register` — Create a Patient or Doctor/Operator account with inline validation, optional profile image URL, or Google sign-in.
- **Session Persistence:** On login or registration, the 7-day JWT returned by the API is stored in `localStorage` under `safecare_token`. Every outgoing API request automatically attaches `Authorization: Bearer <token>`. On page load or refresh, `AuthProvider` calls `GET /api/auth/me` to restore the active user session and clears invalid or expired tokens automatically.
- **Route Guard:** Navigating to any `/dashboard/*` URL while logged out automatically redirects to `/login`.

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

Seed these accounts in `safecare-server` using `npm run seed`:

| Role            | Email                  | Password      |
| --------------- | ---------------------- | ------------- |
| Admin           | `admin@safecare.com`   | `Admin@1234`  |
| Doctor/Operator | `doctor@safecare.com`  | `Doctor@1234` |
| Patient         | `patient@safecare.com` | `Patient@1234`|
