# Travel Mitra — Architecture & System Design

## 1. Platform Overview
**Travel Mitra** is a luxury hospitality, hotel reservation, destination wedding, and event booking platform initially focused on **Odisha** (Puri, Bhubaneswar, Konark, Chilika, Gopalpur, Cuttack, Daringbadi, Koraput) with a multi-state architecture ready for expansion across India (Goa, Udaipur, Jaipur, Kerala, Mumbai, etc.).

### Core Business Model: Enquiry-Led & Manual Confirmation
- Customers submit structured **hotel enquiries** or **wedding/banquet enquiries**.
- The Travel Mitra administration & sales team verifies real-time room/venue availability directly with partnered properties, negotiates tariff where needed, prepares itemized quotations, and confirms reservations only after verification and payment/approval.
- The platform **never** falsely marks a room as available or a booking as confirmed without actual server-side confirmation.
- The Prisma schema (`RoomInventory`, `RoomRate`, `Booking`) is intentionally structured so live PMS/channel-manager availability feeds and automated bookings can be plugged in later via `backend/src/integrations/`.

## 2. Separation of Concerns
All application source code is strictly separated:
- `/frontend` — Next.js (App Router), React, TypeScript, Tailwind CSS, Framer Motion, React Hook Form, Zod, TanStack Query. Zero backend logic or DB access.
- `/backend` — NestJS, TypeScript, REST API, Prisma ORM, PostgreSQL, JWT Auth, RBAC, Email OTP verification, Multer uploads, Swagger/OpenAPI-ready DTO validation.
- `/docs` — Architecture, API contracts, and development roadmap.
- `/deployment` — Production Nginx reverse proxy config, Docker Compose for PostgreSQL/Redis/app services, and Linux VPS deployment runbook.

## 3. Roles & Access Isolation (RBAC)
| Role | Access Scope |
| --- | --- |
| `SUPER_ADMIN` | Full platform control, staff & role management, financial settlements, global settings |
| `ADMIN` | Partner/hotel approval, content/CMS/SEO, bookings, leads, wedding management |
| `OPERATIONS_MANAGER` | Availability checks, hotel allocation, booking lifecycle updates, cancellations |
| `SALES_EXECUTIVE` | Lead CRM, follow-ups, quotation preparation, customer communication |
| `HOTEL_PARTNER` | Own properties, rooms, rates, inventory, enquiries/bookings scoped to partner |
| `WEDDING_VENDOR` | Own vendor profile, portfolio, wedding/event enquiries scoped to vendor |
| `CUSTOMER` | Own enquiries, bookings, reviews, profile |

## 4. Security Architecture
- Passwords hashed with `bcryptjs` (cost factor 12).
- OTP codes generated cryptographically, hashed before storage in `OTPVerification`, strictly time-limited (10 min expiry), single-use, and rate-limited on send/resend.
- Short-lived JWT access tokens + refresh token rotation support.
- Global `ValidationPipe` (`whitelist: true`, `forbidNonWhitelisted: true`, `transform: true`).
- Helmet security headers, restricted CORS origins, `@nestjs/throttler` rate limiting.
- Backend-only financial calculations (booking total, hotel payable, platform commission, GST, balance due) inside Prisma `$transaction` blocks.
- File upload validation (MIME whitelist, extension check, size limit, safe generated filenames).
- Structured `AuditLog` entries for sensitive actions (approvals, booking transitions, payments, role changes).

## 5. Design System Tokens
| Token | Hex | Usage |
| --- | --- | --- |
| Primary Forest Green | `#173E35` | Brand primary, headers, hero overlays, primary buttons |
| Secondary Dark Green | `#234F43` | Hover states, secondary surfaces, active nav |
| Champagne Gold | `#D6B77A` | Accents, badges, luxury dividers, highlights |
| Warm Ivory | `#F7F4EC` | Primary page background, editorial sections |
| Pure White | `#FFFFFF` | Cards, forms, elevated surfaces |
| Charcoal | `#252B29` | Primary body & heading ink |
| Muted Grey | `#858B87` | Secondary copy, metadata, borders |

Typography:
- Display / Editorial serif: `Cormorant Garamond` / `Playfair Display` (via `next/font/google`)
- UI / Body sans-serif: `Plus Jakarta Sans` / `Inter` (via `next/font/google`)
