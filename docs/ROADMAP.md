# Travel Mitra — Implementation Roadmap

## Stage 1 — Foundation, Database, Auth & Public Discovery
- [x] Monorepo folder structure strictly separating `/frontend` and `/backend`
- [x] Architecture, API contracts, and deployment documentation
- [ ] PostgreSQL + Prisma normalized schema covering all 30+ domain models
- [ ] NestJS core setup (validation, Helmet, CORS, rate limiting, error filter, Swagger-ready structure)
- [ ] Auth module with bcrypt password hashing, hashed email OTP verification, JWT, RBAC guards
- [ ] Next.js App Router design system (`#173E35`, `#234F43`, `#D6B77A`, `#F7F4EC`, `#252B29`, `#858B87`)
- [ ] Luxury homepage, navigation, footer, and interactive hotel discovery with full filtering

## Stage 2 — Hotel Details, Partner Registration & Partner Dashboard
- [ ] Rich hotel detail pages (gallery, room categories, pricing, policies, wedding/banquet spaces, sticky enquiry form)
- [ ] Hotel Partner registration with OTP email verification & pending approval state
- [ ] Hotel Partner dashboard (KPIs, property CRUD, room category CRUD, seasonal pricing, inventory management, enquiry response)

## Stage 3 — Enquiries, CRM, Admin Dashboard & Commission Engine
- [ ] Hotel, wedding, banquet, and vendor enquiry flows with unique reference IDs
- [ ] Super Admin dashboard (overview, approvals, partner/hotel management, CRM pipeline, lead activities)
- [ ] Backend-validated booking & commission calculation engine with lifecycle status guards

## Stage 4 — Destination Weddings, Banquets & Vendors
- [ ] Destination weddings showcase & venue detail pages (Beach, Palace, Garden, Heritage)
- [ ] Banquet & event venues discovery
- [ ] Wedding planners & vendors directory with portfolio views & enquiry forms

## Stage 5 — Payments, Notifications, SEO, Testing & Deployment
- [ ] Payment gateway integration structure (Razorpay signature verification) & Email notification service
- [ ] Technical SEO (dynamic metadata, canonical URLs, `sitemap.xml`, `robots.txt`, JSON-LD Schema.org)
- [ ] Unit & integration tests for backend core business logic
- [ ] Production Nginx config, Docker Compose, VPS deployment runbook
