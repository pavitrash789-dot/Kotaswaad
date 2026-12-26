# Kota Swaad

Full-stack storefront and admin operations portal for Kota Swaad — Kota's famous food, delivered.

## Structure

- `src/` — React + Vite storefront (`KotaSwaad.jsx`, `LuminaSlider.jsx`, `main.jsx`)
- `public/` — Static images and logo served by Vite / production build
- `server/index.js` — Express storefront API & static server (default port `4000`)
- `admin/server.js` — Express admin portal server (default port `4001`)
- `admin/public/` — Admin portal UI
- `start.command` / `start-admin.command` — macOS double-click launchers
- `data/` — Runtime JSON storage (auto-created, gitignored)

## Prerequisites

- [Node.js](https://nodejs.org/) 18+ (uses built-in `fetch`)

## Setup

```bash
npm install
cp .env.example .env
```

Edit `.env` and configure:

- `ADMIN_USERNAME` and `ADMIN_PASSWORD` (required for the admin portal)
- **Manual UPI payments:** `UPI_ID` and `PAYEE_NAME` (enables QR + deep-link UPI checkout with UTR verification)
- Email delivery (for OTP sign-in and order confirmations):
  - **SMTP** (`SMTP_USER`, `SMTP_PASS`, and optionally `SMTP_HOST`, `SMTP_PORT`, `SMTP_FROM`), or
  - **Resend** (`RESEND_API_KEY`, `OTP_FROM`)
- Optional **Razorpay** keys (`RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`) for online gateway payments; if empty, Razorpay stays disabled.

## Running

### Development (hot reload)

Runs the storefront API (`:4000`), admin portal (`:4001`), and Vite dev server (`:5173`, proxying `/api` to `:4000`):

```bash
npm run dev
```

### Production

```bash
npm run build
npm start
```

- Storefront: `http://localhost:4000`
- Admin portal: `http://localhost:4001`

You can also run each server separately with `npm run start:store` and `npm run start:admin`.
