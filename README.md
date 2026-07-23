# AffNetwork

Affiliate network tracking platform inspired by TUNE/HasOffers — built with Next.js.

## Features (MVP)

- **3 portals**: Network Admin · Affiliate · Advertiser
- **Offer management**: CPA/CPC/CPI/CPS/CPL, caps, approval, geo tags
- **Affiliate access**: approve / block per offer, custom payouts
- **Tracking**: `/click` redirect + `/postback` S2S conversions
- **Macros**: `{transaction_id}`, `{affiliate_id}`, `{offer_id}`, `{sub1}`…
- **Reports**: by offer / affiliate with revenue, payout, profit
- **Conversion workflow**: approve / reject

## Quick start

```bash
npm install
npx prisma migrate dev
npm run db:seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### Demo accounts (password: `password123`)

| Role | Email |
|------|-------|
| Network | `admin@affnetwork.local` |
| Affiliate | `aff@traffic.test` |
| Advertiser | `adv@acme.test` |

## Tracking API

### Click

```
GET /click?offer_id=OFFER_ID&affiliate_id=AFFILIATE_ID&sub1=source
```

Records a click and 302-redirects to the offer URL with macros replaced.

### Postback (S2S)

```
GET /postback?transaction_id=txn_xxx&amount=99.00
```

Or cookieless:

```
GET /postback?offer_id=...&affiliate_id=...&amount=99.00
```

Response:

```json
{ "status": 1, "event_id": "...", "payout": 25, "revenue": 40 }
```

## Stack

- Next.js 16 (App Router) + TypeScript + Tailwind CSS 4
- Prisma + SQLite (swap `DATABASE_URL` to PostgreSQL for production)
- Cookie JWT auth (jose + bcryptjs)

## Project structure

```
src/app/
  network/      # Network admin portal
  affiliate/    # Publisher portal
  advertiser/   # Advertiser portal
  click/        # Tracking click endpoint
  postback/     # Conversion postback
prisma/         # Schema + seed
```

## Next steps (roadmap)

1. PostgreSQL + Redis for production scale
2. Goals / multi-event, geo targeting engine
3. Affiliate invoices & payment integrations
4. Public HasOffers-compatible Network/Affiliate API
5. Dedicated tracking edge service + ClickHouse reporting
