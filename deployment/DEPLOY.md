# Travel Mitra — Linux VPS Deployment Guide

1. **Provision Database & Redis**
   ```bash
   cd deployment
   docker compose up -d
   ```

2. **Deploy Backend (`/backend`)**
   ```bash
   cd backend
   cp .env.example .env  # Fill real DATABASE_URL, JWT secrets, SMTP, Razorpay keys
   npm ci
   npx prisma generate
   npx prisma db push    # Or npx prisma migrate deploy
   npm run build
   pm2 start dist/main.js --name travel-mitra-api
   ```

3. **Deploy Frontend (`/frontend`)**
   ```bash
   cd frontend
   cp .env.example .env.local  # Set NEXT_PUBLIC_API_URL=https://travelmitra.in/api/v1
   npm ci
   npm run build
   pm2 start npm --name travel-mitra-web -- start
   ```

4. **Configure Nginx & TLS**
   - Copy `deployment/nginx.conf` to `/etc/nginx/sites-available/travelmitra`
   - Symlink into `sites-enabled/`, run `nginx -t && systemctl reload nginx`
   - Issue HTTPS certificate with Certbot: `sudo certbot --nginx -d travelmitra.in -d www.travelmitra.in`
