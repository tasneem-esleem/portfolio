# Tasneem Esleem, Portfolio

Personal portfolio built with Next.js (App Router), TypeScript, Tailwind CSS v4 and Framer Motion.
It ships in English and Arabic (full RTL) and in dark and light themes.

It also has a small, production-grade backend in the same app: a contact form that stores messages in
PostgreSQL and emails a notification, protected against spam, and a private `/admin` inbox with passwordless sign-in.
See [Backend](#backend).

The visual idea: the page is a piece of *aida cloth*, the gridded fabric that Palestinian Tatreez is stitched on.
Every motif (the hero star, dividers, hem borders, card corners, the cursor) is made of real cross-stitches
generated on one grid and drawn in with SVG stroke animation.

## Run locally

Requires Node.js 22.12 or newer, and Docker (for the local database).

```bash
npm install
cp .env.example .env       # then fill in ADMIN_EMAIL, HASH_SECRET and CRON_SECRET
npm run db:up              # PostgreSQL in Docker, on port 5433
npm run db:migrate         # create the tables
npm run dev                # http://localhost:3000
```

Locally, emails (contact notifications and sign-in links) are printed to the terminal instead of being sent,
and the bot check uses Cloudflare's test keys, which always pass.

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build / serve it |
| `npm run lint` / `npm run typecheck` | ESLint / TypeScript |
| `npm test` | Unit and integration tests (needs the Docker database) |
| `npm run db:migrate` | Create a migration after editing `prisma/schema.prisma`, and apply it locally |
| `npm run db:studio` | Browse the local database |

## Edit the content

All text lives in one file per language:

| File | What's inside |
| --- | --- |
| `data/en.ts` | English: bio, projects, skills, contact, UI labels |
| `data/ar.ts` | Arabic: the same structure |
| `data/types.ts` | The shared shape. TypeScript flags any field missing from a translation |

**Project links:** projects without a public link use `href: "#"` with a `// TODO` comment.
Replace `"#"` with the real URL and the card links up automatically.

**Project images:** placeholders live in `public/images/`
(`masar.jpg`, `learn-smart.jpg`, `e-commerce.jpg`, `rave.jpg`, `enchanted-forest.jpg`).
Replace each with a real screenshot using the same file name (1600×1000 works best).
To regenerate the placeholders: `node scripts/generate-placeholders.mjs`.

## Structure

```
app/
  layout.tsx            fonts, SEO metadata, pre-paint language script
  (site)/               the public site: layout (providers, navbar, footer), page.tsx, work/[id]
  admin/                the private inbox: login, verify, messages/[id], server actions
  actions/contact.ts    the contact form's server action
  api/cron/cleanup/     daily cleanup of expired sessions, tokens and counters
  globals.css           design tokens (both themes), base styles, Lenis + view-transition CSS
  icon.svg              favicon
  apple-icon.tsx        iOS home-screen icon (generated)
  opengraph-image.tsx   social preview image (generated)
components/
  providers/            theme (next-themes), language, intro timing, Lenis smooth scroll
  layout/               Navbar, MobileMenu, Footer, SiteChrome (skip link, preloader, cursor)
  sections/             Hero, About, Projects, Skills, Contact
  tatreez/              Stitches (SVG cross-stitch renderer), hem band, lattice, divider
  ui/                   ProjectCard, Magnetic, Reveal, toggles, CopyEmailButton, cursor, preloader
  contact/              the contact dialog (form, validation, bot check)
data/                   en.ts, ar.ts, types.ts, index.ts
lib/
  tatreez.ts            motif grids → cross-stitch SVG paths
  hooks.ts              media queries, active-section tracking
  contact.ts            contact form rules, shared by the browser and the server
  server/               server-only code: env, database, services, rate limiting, email, auth
prisma/                 schema.prisma and migrations
tests/                  Vitest suites (run against a real PostgreSQL test database)
public/images/          project images
scripts/                placeholder image generator, production migration step
proxy.ts                guards /admin before it renders
```

## Backend

Everything runs inside the Next.js app on Vercel, with no separate server. The public pages stay static.

**Contact form.** A server action validates the input with Zod (the same rules run in the browser for instant
feedback), then stops bots in layers: a hidden honeypot field, a rate limit (5 messages per hour per IP),
and Cloudflare Turnstile, which fails closed if Cloudflare can't be reached. The message is saved to PostgreSQL first;
the email notification (via Resend, with the sender as reply-to) is sent after the response, so a slow or
failing email provider never loses a message or slows the visitor down.

**Admin inbox (`/admin`).** Sign-in is passwordless. Only `ADMIN_EMAIL` can sign in, and other addresses get the same answer without an email being sent.
The emailed link works once and expires after 15 minutes. Its token sits in the URL fragment, so it never appears
in server logs, and it is only used when you press a button, so email scanners that open links can't use it up.
Sessions last 7 days in an HttpOnly cookie. Every page and action checks the session on the server (`requireAdmin`);
`proxy.ts` only adds an early redirect and no-index/no-cache headers.

**Data and privacy.** Only SHA-256 hashes of sign-in tokens and session tokens are stored, and IP addresses are stored
as an HMAC (enough to rate-limit, not enough to recover the address). Rate limits are a single atomic
PostgreSQL upsert, so they hold under concurrent requests and across serverless instances. A daily Vercel Cron job
deletes expired sessions, tokens and counters.

**Tests.** `npm test` runs the services against a real PostgreSQL database: validation, spam layers,
rate limiting under concurrency, single-use links under concurrency, expiry, sessions and the inbox queries.
GitHub Actions runs lint, typecheck, tests and the build on every push (`.github/workflows/ci.yml`).

## Deploy on Vercel

1. Import the repository at [vercel.com/new](https://vercel.com/new). Vercel detects Next.js, so keep the defaults.
2. **Database:** in the project, open Storage → Create Database → Neon (Postgres). This sets `DATABASE_URL` and
   `DATABASE_URL_UNPOOLED`.
3. **Email:** create an API key at [resend.com](https://resend.com). Until you verify a domain there, keep
   `EMAIL_FROM="Portfolio <onboarding@resend.dev>"` and use the address you signed up to Resend with as `ADMIN_EMAIL`,
   since that's the only address Resend delivers to before a domain is verified.
4. **Bot check:** in the Cloudflare dashboard, open Turnstile → Add widget, and add your Vercel domain. You get a
   site key and a secret key.
5. In Settings → Environment Variables (Production), add:

   | Variable | Value |
   | --- | --- |
   | `ADMIN_EMAIL` | your address |
   | `RESEND_API_KEY` | from Resend (`re_...`) |
   | `EMAIL_FROM` | see step 3 |
   | `NEXT_PUBLIC_TURNSTILE_SITE_KEY` / `TURNSTILE_SECRET_KEY` | from Cloudflare |
   | `HASH_SECRET`, `CRON_SECRET` | two different random values: `node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"` |
   | `NEXT_PUBLIC_SITE_URL` | optional, only for a custom domain (for example `https://tasneem.dev`) |

6. Redeploy. Production builds apply pending migrations (`prisma migrate deploy`, which never deletes data)
   before building. Preview deployments never touch the production database.

In production the server refuses to start the backend without `RESEND_API_KEY`, the two Turnstile keys and `CRON_SECRET`,
and the error names whichever variable is missing.

## Accessibility and motion

- Semantic landmarks, a skip link, visible focus rings, labelled controls, and alt text on every image.
- The mobile menu traps focus, closes on Escape, and returns focus to its button.
- `prefers-reduced-motion`: smooth scrolling, the custom cursor, tilt, magnetic pull, parallax and stitch-drawing
  are switched off. Simple fades remain.
- Animations only change `transform` and `opacity`. The exceptions are the SVG stitch drawing (stroke-dashoffset)
  and the theme switch's circular reveal.
