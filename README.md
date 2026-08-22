# Vellum

A clean article reader: paste a link, get the piece without the clutter, plus an optional AI briefing. If the live page is gated, it tries a public archive — it does not log into subscriptions or break DRM.

Home-screen installable (Add to Home Screen). Tips later via Stripe / Ko-fi.

## What you do next

1. **This repo** — already on GitHub.
2. **Vercel** — import the repo, set env vars, deploy. That is the live website.
3. **Stripe** — after the site is up. A Payment Link or checkout can power the Support page.

## Deploy on Vercel

1. Go to [vercel.com/new](https://vercel.com/new) and import **`Dunn21139/vellum`**.
2. Framework: Vite is fine. Build command is `npm run build`.
3. Environment variables:

| Name | Value |
|---|---|
| `XAI_API_KEY` | from [console.x.ai](https://console.x.ai) |
| `VITE_AUTH_ENABLED` | `false` |

4. Deploy. You get a `*.vercel.app` URL anyone can open — no Grok account.
5. Optional: add your own domain in the Vercel project (Settings → Domains).

Briefings spend **your** xAI credits whenever a visitor clicks them.

## Local

```bash
cp .env.example .env
# put XAI_API_KEY in .env
npm install
npm run dev
```

App runs at `http://localhost:8080`.

## Tips / Stripe (later)

The Support page is already in the app (`/support`). Until a link is set, the tip button stays off.

When you have Stripe:

1. Create a [Payment Link](https://dashboard.stripe.com/payment-links) (one-off tip amounts).
2. Paste it as `SUPPORT_URL` in [`src/lib/support.ts`](src/lib/support.ts).
3. Redeploy.

Ko-fi, PayPal.me, or GitHub Sponsors work the same way — any `https://` URL.

## Stack

TanStack Start, React, Tailwind, Mozilla Readability, xAI for briefings.
