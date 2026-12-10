# Shree Durgaparameshwari Sannidhana (Regd. Trust 2008), Ullur — Official Web Portal

Official bilingual (**English** & **Kannada / ಕನ್ನಡ**) web portal for **Shree Durgaparameshwari Sannidhana Trust**, Post Kemundel, Ulluru Village, Yellur, Udupi District, Karnataka – 574119.

---

## 1. Architecture & Key Capabilities

- **Framework & Runtime:** Next.js `16.4.5` (App Router, Cache Components, Partial Prefetching, Turbopack), React `19.3.0`, TypeScript `5`, and Tailwind CSS `v4`.
- **Zero-Database Serverless Design:** All temple schedules, Seva offerings, festival details, committee rosters, and gallery albums are stored in version-controlled TypeScript data files and `public/assets/`, requiring zero database maintenance or recurring DB fees.
- **Full Bilingual Experience (`en` / `kn`):** Instant English and Kannada language toggle persisted via `LanguageContext` (`useSyncExternalStore`) across navigation, forms, festival schedules, and downloadable receipts.
- **Online Seva Booking & Vidyanidhi Education Trust Donations:**
  - Server-side Razorpay Order creation (`POST /api/razorpay/create-order`) locking Seva catalog prices (`unitPrice × memberCount`, up to 15 family Sankalpa members) and Trust donation bounds (`₹101 – ₹5,00,000`, `INR`).
  - Cryptographic `HMAC-SHA256` payment signature verification (`POST /api/razorpay/verify`) using `crypto.timingSafeEqual`.
  - Instant downloadable PDF receipts (`jsPDF` + `html-to-image`) and non-blocking dual SMTP email dispatch (`POST /api/send-receipt`) to both the devotee (supporting official Gmail, Yahoo, and Outlook domains with typo protection) and the Trust office (`shridurgaparameshwariullur@gmail.com`).
- **Security & SEO Hardening:** Global HTTP security headers (`Content-Security-Policy`, `Strict-Transport-Security`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`), sliding-window per-IP API rate limiting (`src/lib/rateLimit.ts`), PDF `%PDF-` magic-byte validation, dynamic `/sitemap.xml`, `/robots.txt`, and Open Graph social sharing metadata.

---

## 2. Local Development & Verification

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure local environment variables:**
   Copy `.env.example` to `.env.local` and populate your Razorpay Test Key ID and Gmail SMTP App Password:
   ```bash
   cp .env.example .env.local
   ```

3. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your browser.

4. **Type-check, lint, and verify production build:**
   ```bash
   npx tsc --noEmit
   npx eslint
   npm run build
   npm run start
   ```

---

## 3. Content Update Guide (Supervisor Handover)

| What to Update | File / Folder Location |
| :--- | :--- |
| Announcement bar, daily darshan/aarti timings, Seva prices, festival dates, phone numbers & address | `src/data/siteData.ts` |
| Managing Committee & Temple Priests roster (`2026–2028`) | `src/data/committee.ts` |
| Committee member portraits (auto-matched by normalized member name) | `public/assets/committee-members/` |
| Photo Gallery albums (auto-scanned at build time when `.jpg`/`.png`/`.webp` photos are added) | `public/assets/varshik-pooja/<year>/`, `public/assets/navaratri/<year>/`, `public/assets/temple-and-sacred moments/<album>/` |
| Canonical domain & default social share image | `src/lib/siteConfig.ts` (or `NEXT_PUBLIC_SITE_URL` in Vercel) |

After updating any data file or adding new gallery images, commit and push to `main`—Vercel automatically rebuilds and deploys the updated portal.

---

## 4. Production Live Cutover Checklist (Once Trust PAN & Razorpay Live KYC Arrive)

Currently, the portal runs safely in **Razorpay Test Mode** (`rzp_test_*`), labeling all test transactions and PDF receipts with `DEMO / TEST, not a valid receipt`.

When the Trust's Razorpay Live Mode activation is approved, go to **Vercel Dashboard → Project Settings → Environment Variables** (Production), configure the variables below, and trigger a **Redeploy**:

| Environment Variable | Production Value | Notes |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_SITE_URL` | `https://your-official-temple-domain.org` | Canonical public URL (no trailing slash); powers Open Graph, `sitemap.xml`, and `robots.txt`. |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | `rzp_live_XXXXXXXXXXXXXXXX` | Public Razorpay **Live** Key ID. Because it starts with `rzp_live_`, `IS_TEST_MODE` (`src/utils/generateReceipt.ts`) automatically flips to `false`, removing `DEMO / TEST` watermarks and switching receipt numbers to `ULLUR-SEVA-*` and `ULLUR-TRUST-*`. |
| `RAZORPAY_KEY_SECRET` | `<Live Key Secret from Razorpay>` | **Server-only secret** (never prefix with `NEXT_PUBLIC_`). Mandatory in Live Mode; APIs fail closed without it. |
| `SMTP_HOST` | `smtp.gmail.com` | SMTP server hostname for automated PDF receipt delivery. |
| `SMTP_PORT` | `465` | Implicit TLS port (`465`). |
| `SMTP_USER` | `shridurgaparameshwariullur@gmail.com` | Official Trust Gmail account. |
| `SMTP_PASS` | `<16-char Gmail App Password>` | **Server-only secret** (Google Account → 2-Step Verification → App Passwords). |
| `EMAIL_FROM` *(optional)* | `shridurgaparameshwariullur@gmail.com` | Optional sender address override. |

### Post-Cutover Smoke Test (3 Minutes)
1. Open the live domain over HTTPS and confirm the announcement ticker, navigation, and bilingual toggle (`ಕನ್ನಡ` / `English`) render cleanly on mobile and desktop.
2. Complete one minimum live transaction (`₹101` Education Trust donation or lowest-priced Seva), verify Razorpay Checkout opens without a `Test Mode` badge, and stay on the screen until the receipt opens.
3. Confirm the generated PDF receipt carries an official `ULLUR-*` receipt number (no `DEMO / TEST` banner) and arrives via email in both the devotee's inbox and `shridurgaparameshwariullur@gmail.com`.
