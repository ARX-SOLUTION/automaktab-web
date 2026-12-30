# Automaktab Marketing Site

The public localized marketing site for Automaktab.

## Language

**Canonical Uzbek URL**:
Uzbek content uses an unprefixed public URL. A direct `/uz` or `/uz/*` request redirects to the unprefixed canonical path.
_Avoid_: advertising `/uz` URLs; keep public Uzbek paths unprefixed

## Product boundary

This repo is the public B2B marketing site. The authenticated CRM lives in the sibling `autodrive-frontend` repo at `app.automaktab.uz`; until cutover, that repo also serves the old marketing surface. Compare behavior for parity, not as a design source of truth.

The landing is the single conversion path. Pricing, feature, FAQ, and similar pages are SEO entry surfaces that lead back to the landing CTA. The primary CTA is immediate self-service demo access, not a callback form.

## Design tokens

The public system is recorded in `DESIGN.md` and [ADR 0006](docs/adr/0006-questions-and-answers-landing.md): white pages, ink Manrope type, one blue accent. Tokens for every page are in `src/app/globals.css`; the home page adds its own in `src/components/landing/home/home.css`, scoped to `.home`. Fonts are self-hosted (`src/app/fonts.css`, `public/fonts`).

The home page is `src/components/landing/home/`: `Hero`, `Questions` (motion in `questions-motion.ts`), `MoneyStage` (`flow.ts` for the saved record, `grains.ts` and `shaders.ts` for the particles), `Offer` with `LeadForm`, `Faq`. Its figures come from `src/content/home-records.ts`, its words from `src/content/{uz,ru,en}.ts`. Interactive parts change local component state only and send the existing privacy-safe `preview_interact` event, never names or amounts.

Product examples are authored HTML and SVG with invented data; the site renders no CRM screenshots. Everything is complete in the server HTML. Pinned scenes start only when they fit the screen and motion is allowed, and they undo themselves when either changes.

## Localization

- Locales are `uz`, `ru`, and `en`; Uzbek is unprefixed, while Russian and English use URL prefixes.
- The URL determines the locale; the `NEXT_LOCALE` cookie only records it. Unprefixed paths, `/` included, are always Uzbek: `next.config.ts` serves them from the internal `/uz` tree and redirects a public `/uz` back.
- `src/app/[locale]/layout.tsx` is the only root layout. A second one makes the browser reload the page when the language changes.
- Every page emits all locale alternates, `x-default`, and a self-referencing canonical.
- `src/i18n/config.ts` is the locale source of truth. Keep derived locale lists in metadata, sitemap, and navigation aligned with it.
- Next.js 16 locale routing lives in `proxy.ts`, not `middleware.ts`.
- Landing copy comes from typed objects in `src/content/`; SEO copy comes from `src/config/` and is selected by the validated route locale; this repo does not use `next-intl` hooks.

## Content and blog contract

Marketing copy lives in version-controlled modules under `src/content/` and `src/config/`, one set per locale. The build schema requires all three locales. Blog content is the exception and comes from the backend's public `GET /blog-posts` and `GET /blog-posts/:slug` endpoints.

The list response is `{ success: true, data: { items, total, page, limit } }`; pagination metadata is flat inside `data`. The single response uses the same success wrapper. Missing and draft slugs intentionally return the same 404 error envelope.

The web client fetches blog data with one-hour revalidation. Preserve time-based regeneration so newly published articles and the sitemap update without a web redeploy.

## SEO and deployment

Before release, verify that existing indexed URLs resolve or redirect, Organization/SoftwareApplication/Article structured data remains present, the sitemap covers every locale and published article, `www` redirects to the apex domain, and security headers remain intact. Confirm the tested response is the real page rather than an edge bot-challenge page.

The site deploys as its own Vercel project. Do not set Next.js `output: "standalone"`; domain cutover remains gated by an explicit parity check and is not part of routine work.
