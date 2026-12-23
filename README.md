# HomeFix Client

Frontend web application for **HomeFix**, a home service booking platform for **Cleaning**, **Electrical**, **Plumbing**, **AC Repair**, and **Painting**.

## Tech Stack

- **Framework:** Next.js App Router, React, TypeScript
- **Styling:** Tailwind CSS, Lucide Icons, Framer Motion
- **State & UX:** React Context (Auth, Language EN/BN, Theme, Wishlist), Sonner toasts

## Key Features

- **Home & Provider Directory:** Search and filter verified home service providers by service category, city/location, price range, and rating.
- **Service Categories:** Browse providers across Cleaning, Electrical, Plumbing, AC Repair, and Painting.
- **Provider Profiles & Service Packages:** View provider details, verified ratings and reviews, fixed-price service packages with included items, and real-time slot availability.
- **Booking & Checkout Flow:** Select a date, time slot, and optional service package, then pay via Stripe (test mode) or mobile banking (bKash, Nagad, Rocket).
- **Customer Dashboard:** Track bookings, download PDF invoices, upload service documents (reports, receipts, warranties), save favorite providers, and submit a 1–5 star rating and review after a booking is Completed.
- **Provider (Operator) Dashboard:** Manage time slots, create and edit service packages, confirm/start/complete customer bookings, and monitor earnings.
- **Admin Dashboard:** Verify providers, manage service categories, oversee bookings and transactions, moderate reviews, and update site settings.

## Local Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Create `.env.local`:**
   ```bash
   cp .env.local.example .env.local
   ```
   Set `NEXT_PUBLIC_API_URL=http://localhost:5000` (and optionally `NEXT_PUBLIC_GOOGLE_CLIENT_ID`).

3. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your browser (make sure `homefix-server` is running on `http://localhost:5000`).

4. **Build for production:**
   ```bash
   npm run build
   npm start
   ```

## Test Accounts

After running `npm run seed` in `homefix-server`, you can sign in with:

| Role | Email | Password |
| :--- | :--- | :--- |
| Admin | `admin@HomeFix.com` | `Admin@1234` |
| Provider (Operator) | `Provider@HomeFix.com` | `Provider@1234` |
| Customer | `Customer@HomeFix.com` | `Customer@1234` |
