# Travel Mitra — Premium Hotel Booking, Hospitality & Destination Wedding Platform

Travel Mitra is an enterprise-oriented hospitality, hotel reservation, destination wedding, and banquet booking platform initially focused on **Odisha** (Puri, Bhubaneswar, Konark, Chilika, Gopalpur, Daringbadi) and architected for pan-India expansion.

## Architecture
- **`/frontend`** — Next.js (App Router), React, TypeScript, Tailwind CSS, Framer Motion, Lucide React, React Hook Form, Zod, TanStack Query.
- **`/backend`** — NestJS, TypeScript, REST API, Prisma ORM, PostgreSQL, JWT + RBAC, Email OTP verification, Multer uploads.
- **`/docs`** — [Architecture](docs/ARCHITECTURE.md), [API Contracts](docs/API_CONTRACTS.md), [Roadmap](docs/ROADMAP.md).
- **`/deployment`** — Production Docker Compose, Nginx configuration, and Linux VPS deployment guide.

## Business Model
Travel Mitra currently operates on an **enquiry-led, manual-confirmation** model:
1. Guests submit hotel, wedding, banquet, or vendor enquiries.
2. The Travel Mitra team verifies availability with the partnered property and prepares a tailored quotation.
3. Bookings are marked **Confirmed** only after verified approval and payment — never assumed automatically.
4. The database schema (`RoomInventory`, `RoomRate`, `Booking`) is ready for future live PMS/channel-manager integration.

## Quick Start

### 1. Backend (`/backend`)
```bash
cd backend
cp .env.example .env   # Configure DATABASE_URL, JWT_SECRET, SMTP, Razorpay keys
npm install
npx prisma generate
npx prisma db push     # Or: npx prisma migrate dev
npm run prisma:seed    # Development demo data (clearly marked)
npm run start:dev
```
Backend API runs at `http://localhost:4000/api/v1`.

### 2. Frontend (`/frontend`)
```bash
cd frontend
cp .env.example .env.local   # Set NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1
npm install
npm run dev
```
Frontend runs at `http://localhost:3000`.

### 3. Tests & Builds
```bash
# Backend unit tests & build
cd backend && npm test && npm run build

# Frontend type-check & production build
cd frontend && npx tsc --noEmit && npm run build
```

## Security Notes
- Never commit `.env` files or secrets.
- OTP codes and passwords are always hashed before database storage.
- All financial calculations (room totals, GST, platform commission, hotel payable) are computed and verified exclusively on the backend.
