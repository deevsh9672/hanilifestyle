# Hani Life Style — Full-Stack E-Commerce Platform

**Tagline:** Family Wears | New Collection  
**Location:** Sanganer, Jaipur, Rajasthan, India  
**Phone / WhatsApp:** +91 8824638410  
**Currency / Language:** INR (`₹`), English

Built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **MongoDB Atlas (Mongoose with transactions)**, **Cloudinary**, **Razorpay + Cash on Delivery**, and **Nodemailer SMTP**.

---

## Key Features

- **Customer Store:** Editorial home page (hero slider, Men/Women/Kids tiles, new arrivals, best sellers, festive & wedding edit, offers, Visit Our Store section), live search suggestions, multi-facet filters (category, size, colour, price, discount), sorting & pagination, product detail page with gallery zoom, colour/size picker, size guide, pincode delivery check, WhatsApp ordering, verified buyer reviews only, cart with coupons & server-side pricing, Razorpay + COD checkout, static info & policy pages, mobile bottom bar, floating WhatsApp & Call buttons, custom 404.
- **User Panel (`/account`):** Email/password and Mobile OTP login, forgot/reset password, profile editing, multiple delivery addresses, wishlist, order tracking timeline, printable/downloadable tax invoice, cancel/return/exchange requests, verified buyer reviews (only after delivery).
- **Admin Panel (`/admin`):** Separate secure login (`/admin/login`), role-based access (`OWNER` full access vs `STAFF` products & orders only), dashboard KPIs & 7-day revenue chart, product CRUD + variants (SKU, price, stock) + Cloudinary upload + bulk CSV upload, categories, banners, coupons, orders (status updates with email notifications, invoice & packing slip print), returns/refunds with atomic restock, customers (block/unblock), review moderation, sales & stock CSV reports, and store settings (shipping, serviceable pincodes, COD toggle).
- **Security:** `bcryptjs` (cost 12) password hashing, separate `HttpOnly` `Secure` `SameSite=Lax` JWT cookies (`hls_session` & `hls_admin_session`), Mongo-backed rate limiting on login/OTP/forgot-password, Zod input validation, server-side INR pricing, timing-safe Razorpay HMAC-SHA256 signature verification, CSV formula-injection neutralization, and MongoDB transactions to prevent overselling stock.
- **SEO & Speed:** Local SEO targeting *"clothing store in Sanganer Jaipur"*, `ClothingStore` & `Product` JSON-LD schema (no fabricated `aggregateRating`), dynamic `sitemap.xml` & `robots.txt`, Open Graph tags, optimized lazy-loaded images.

---

## Quick Start (Local Development)

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Configure environment variables:**
   Copy `.env.example` to `.env` and fill in your values:
   ```bash
   cp .env.example .env
   ```
   > Even without `MONGODB_URI`, the storefront renders in **sample catalogue preview mode** (all sample items are labeled `Sample` with zero fabricated reviews or ratings). For auth, checkout, orders, and admin persistence, connect a MongoDB Atlas replica-set cluster.

3. **Run development server:**
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` (Store) and `http://localhost:3000/admin` (Admin).

---

## Environment Variables

| Variable | Purpose |
| :--- | :--- |
| `NEXT_PUBLIC_APP_URL` | Canonical URL (e.g. `https://hanilifestyle.com`) |
| `MONGODB_URI` | MongoDB Atlas connection string (replica set required for transactions) |
| `JWT_SECRET` | Random 32+ char secret for customer `hls_session` cookie |
| `ADMIN_JWT_SECRET` | Separate random 32+ char secret for admin `hls_admin_session` cookie |
| `OWNER_NAME` / `OWNER_EMAIL` / `OWNER_PHONE` / `OWNER_PASSWORD` | Used by `scripts/create-admin.ts` to seed Owner account |
| `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | Cloudinary image upload credentials |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` / `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` | Razorpay checkout & HMAC signature verification |
| `RAZORPAY_WEBHOOK_SECRET` | Webhook signature secret for `/api/payments/razorpay/webhook` |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_SECURE` / `SMTP_USER` / `SMTP_PASS` / `SMTP_FROM` | Hostinger Email / SMTP credentials for order updates |
| `SMS_PROVIDER` / `MSG91_AUTH_KEY` / `MSG91_TEMPLATE_ID` | Mobile OTP provider (`console` logs OTP in dev server logs) |

---

## Database Seed & Admin Account Creation

After setting `MONGODB_URI` and `OWNER_*` in `.env`:

```bash
# 1. Seed categories, store settings, sample banners, sample coupons, and clearly marked sample products
npm run seed

# 2. Create or update the Owner account
npm run create-admin
```

To add a **Staff** account (Products & Orders access only), create a user in MongoDB `users` with `role: "STAFF"` and a bcrypt-hashed password (or update via Compass/Atlas UI).

---

## Adding Your Real Store Photos

Drop your real store photos (with any people cropped or blurred) into `public/images/` and replace the placeholder references in `src/components/home/StoreSection.tsx`:
- `public/images/store-main.jpg`
- `public/images/store-2.jpg`
- `public/images/store-3.jpg`

---

## Deploying to Hostinger from GitHub

1. **Push project to GitHub:**
   ```bash
   git add .
   git commit -m "Initial Hani Life Style e-commerce platform"
   git push origin main
   ```
2. **In Hostinger hPanel (Node.js Web App / VPS):**
   - Connect your GitHub repository (`main` branch).
   - Select **Node.js 22.x** (or 20.x LTS).
   - Set **Build Command:** `npm run build`
   - Set **Start Command:** `npm run start`
   - Add all production environment variables from `.env.example` (ensure `NODE_ENV=production` and `NEXT_PUBLIC_APP_URL=https://your-domain.com`).
3. **MongoDB Atlas Network Access:** Whitelist your Hostinger server IP address (or `0.0.0.0/0` only if dynamic IP with strong credentials).
4. **Razorpay Webhook:** In Razorpay Dashboard → Webhooks, point to `https://your-domain.com/api/payments/razorpay/webhook` for events `payment.captured` and `payment.failed` using `RAZORPAY_WEBHOOK_SECRET`.
5. **Run Seed & Admin Script Once:** Run `npm run seed` and `npm run create-admin` from Hostinger SSH terminal (or locally pointing `.env` to Atlas).
6. **Verify Health Endpoint:** Visit `https://your-domain.com/api/health` to confirm `mongodb`, `cloudinary`, `razorpay`, and `smtp` report `true`.
