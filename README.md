# Tasneem Esleem, Portfolio

Personal portfolio built with Next.js (App Router), TypeScript, Tailwind CSS v4 and Framer Motion.
It ships in English and Arabic (full RTL) and in dark and light themes.

The visual idea: the page is a piece of *aida cloth*, the gridded fabric that Palestinian Tatreez is stitched on.
Every motif (the hero star, dividers, hem borders, card corners, the cursor) is made of real cross-stitches
generated on one grid and drawn in with SVG stroke animation.

## Run locally

Requires Node.js 20.9 or newer.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npm start          # serve the production build
npm run lint
```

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
  layout.tsx            fonts, SEO metadata, providers, pre-paint language script
  page.tsx              composes the sections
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
data/                   en.ts, ar.ts, types.ts, index.ts
lib/
  tatreez.ts            motif grids → cross-stitch SVG paths
  hooks.ts              media queries, active-section tracking
public/images/          project images
scripts/                placeholder image generator
```

## Deploy on Vercel

1. Push this repository to GitHub.
2. Go to [vercel.com/new](https://vercel.com/new) and import the repository. Vercel detects Next.js automatically, so keep the defaults.
3. Click **Deploy**.
4. Optional: once you add a custom domain, set the environment variable `NEXT_PUBLIC_SITE_URL`
   (for example `https://tasneem.dev`) in Project Settings → Environment Variables, then redeploy.
   This makes Open Graph image URLs absolute. Without it, the Vercel production URL is used.

You can also deploy from the terminal: `npx vercel` (preview) and `npx vercel --prod`.

## Accessibility and motion

- Semantic landmarks, a skip link, visible focus rings, labelled controls, and alt text on every image.
- The mobile menu traps focus, closes on Escape, and returns focus to its button.
- `prefers-reduced-motion`: smooth scrolling, the custom cursor, tilt, magnetic pull, parallax and stitch-drawing
  are switched off. Simple fades remain.
- Animations only change `transform` and `opacity`. The exceptions are the SVG stitch drawing (stroke-dashoffset)
  and the theme switch's circular reveal.
