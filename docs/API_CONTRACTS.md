# Travel Mitra — REST API Contracts

Base URL (development): `http://localhost:4000/api/v1`

## Authentication (`/auth`)
- `POST /auth/register/customer` — Register customer account, sends email OTP
- `POST /auth/register/partner` — Register hotel partner (pending verification + admin approval), sends email OTP
- `POST /auth/register/vendor` — Register wedding vendor (pending verification + admin approval), sends email OTP
- `POST /auth/verify-otp` — Verify hashed email OTP and activate account verification flag
- `POST /auth/resend-otp` — Resend OTP with expiry and cooldown rate limiting
- `POST /auth/login` — Authenticate and issue JWT access & refresh tokens
- `POST /auth/refresh` — Refresh access token
- `GET /auth/me` — Get current authenticated user profile (JWT required)
- `POST /auth/logout` — Revoke/invalidate refresh session

## Public Discovery
- `GET /hotels` — Filter by destination, state, category, minPrice, maxPrice, starRating, facilities, guests, search, sort, page, limit
- `GET /hotels/:slug` — Full hotel details, images, room types, facilities, policies, reviews, wedding/banquet spaces
- `GET /destinations` — Active destinations (Odisha & pan-India)
- `GET /destinations/:slug` — Destination details with featured hotels and wedding venues
- `GET /wedding-venues` — Wedding venues with style (beach, palace, garden, heritage, resort), capacity, location
- `GET /wedding-venues/:slug` — Full wedding venue details and packages
- `GET /wedding-planners` — Verified wedding planners
- `GET /vendors` — Decorators, caterers, photographers, videographers, makeup artists, coordinators
- `GET /banquets` — Banquet & event halls (wedding, corporate, reception, birthday)
- `GET /cms/home` — Homepage banners, collections, testimonials, FAQs
- `GET /seo/:pageKey` — Dynamic SEO metadata for public routes

## Customer Enquiries & Bookings
- `POST /enquiries/hotel` — Create hotel stay enquiry (generates unique `TM-ENQ-...` ID)
- `POST /enquiries/wedding` — Create destination wedding enquiry (generates unique `TM-WED-...` ID)
- `POST /enquiries/banquet` — Create banquet/event enquiry (generates unique `TM-EVT-...` ID)
- `POST /enquiries/vendor` — Create vendor service enquiry
- `GET /bookings/my` — Customer's own bookings (JWT required)
- `GET /enquiries/my` — Customer's own enquiries (JWT required)

## Hotel Partner Dashboard (`/partners`, `/hotels`, `/room-types`, `/inventory`)
- `GET /partners/dashboard` — Partner KPI summary (hotels, rooms, enquiries, confirmed bookings, revenue)
- `GET /partners/hotels` — List partner's hotels
- `POST /partners/hotels` — Create hotel (starts as `DRAFT` or `PENDING_APPROVAL`)
- `PATCH /partners/hotels/:id` — Update own hotel
- `POST /partners/hotels/:id/submit` — Submit hotel for admin approval
- `POST /partners/hotels/:id/images` — Upload hotel gallery images (Multer)
- `POST /room-types` — Create room category (Deluxe, Premium, Executive, Suite, Presidential Suite)
- `PATCH /room-types/:id` — Update room pricing, capacity, amenities
- `PUT /inventory/:roomTypeId` — Upsert date-wise room inventory & availability
- `GET /partners/enquiries` — View enquiries assigned to partner's properties
- `PATCH /partners/bookings/:id/respond` — Accept/reject booking request with remarks

## Super Admin / CRM / Financial Engine
- `GET /admin/overview` — Platform KPIs (customers, partners, hotels, rooms, bookings, enquiries, revenue, commission)
- `GET /admin/partners` — List partners with approval filter
- `PATCH /admin/partners/:id/status` — Approve / suspend / reject partner
- `PATCH /admin/hotels/:id/approval` — Approve / reject / feature hotel
- `GET /admin/enquiries` — CRM lead pipeline with status, source, assignee, follow-up date
- `PATCH /admin/enquiries/:id` — Update lead status, assign staff, set follow-up date, add notes
- `POST /admin/enquiries/:id/activities` — Record lead call/email/note activity
- `POST /bookings` — Admin/Ops creates booking from enquiry or manually (server-side price & commission calculation)
- `PATCH /bookings/:id/status` — Validated lifecycle status transition
- `POST /payments/verify` — Server-verified payment recording (Razorpay signature verification ready)
- `GET /commissions` — Commission ledger and settlement summary
- `PATCH /commissions/:id/settle` — Mark partner settlement status
- `GET /analytics/summary` — Monthly performance & booking funnel metrics
