# LocalBizCompass (localbizcompass.com)

Free local business directory (Next.js 16, App Router, Tailwind v4). It shares its data layer and rules with the
other directory sites (copied from ServiceProviderDirectory) but has its own design and wording. Listings come
from the shared Postgres database through a read-only login.

## Setup

```bash
cp .env.example .env   # set SITE_URL and WEB_DATABASE_URL / WRITE_DATABASE_URL
npm run dev            # http://localhost:3000
```

`node_modules` is hard-linked with the sister sites: don't run `npm install` here without knowing that.
Until this site's own data is added, `.env` points at the local preview database (`localhost:5440/directory`).

| Command | What it does |
|---|---|
| `npm run dev` | Dev server on the default port |
| `npm run build` | Production build |
| `npm test` | Unit tests for data cleaning, category names, search queries, hours and map framing |
| `npm run lint` | ESLint |

## Shared with the other sites (don't change here alone)

`lib/data.ts`, `lib/db.ts`, `lib/env.ts`, `lib/hours.ts`, `lib/slug.ts`, `lib/format.ts`, `lib/category-meta.ts`,
`app/robots.ts`, `app/sitemap.ts`, `next.config.ts`. `lib/actions.ts` keeps the shared logic; only its messages are
reworded.

## Design: "blueprint / drafting table"

- Deep drafting-blue grid-paper bands (`bg-grid`) alternate with crisp white "spec sheet" sections.
- Line art is inline SVG/CSS in `components/drafting.tsx`: compass-rose logo mark, registration crosshairs,
  dimension lines, sheet labels ("Sheet 02: Categories"). The header has a scale-ruler edge (`ruler`).
- Cards are drawing title blocks (`components/cards.tsx`): ruled cells with mono micro-labels. The top-ranked
  business is drawn in a "measured box"; the rest of the ranking is a schedule table.
- City and category tiles print the best business photo there (`getCoverPhotos()`) as a cyanotype over grid
  paper; full colour on hover. No stock photos; `public/` is empty.
- The home hero plots the top three businesses as survey points A, B and C on a compass rose.
- Fonts: Chivo (headings and text) and Chivo Mono (labels), set in `app/layout.tsx`.

## Where things live

- Name, domain, contact email, featured cities: `lib/site.ts`. The logo wordmark is in `components/site-header.tsx`.
- Colours: tokens at the top of `app/globals.css` (`--blueprint`, `--cyan`, `--ink`, `--signal`).
  Safety orange (`--signal`) is for actions only and always carries ink text (white on it fails contrast);
  orange as text on white uses `--signal-text`.
- Favicon: `app/icon.svg`.
