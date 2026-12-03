# Project Memory

## 1. Project Snapshot
- frontend/: React 18 + Vite + TS, Tailwind, shadcn/Radix, TanStack Query, Framer Motion, react-helmet-async (prerendered meta for SEO).
- backend/: Express + MongoDB (Atlas), runs on EC2 under pm2 on port 5001 behind nginx + Cloudflare. API: https://webs.speshwayhrms.com/api
- Deploy: deploy.sh (build, prerender, pm2 restart).

## 3. Design System
- Redesign in progress: "Pochampally Ikat Loom" world (contract: .impeccable/surfaces/frontend-src-pages-home-tsx.md; product truth: PRODUCT.md).
- Tokens live in src/index.css under `.loom` (cotton = white #FFFFFF since 2026-12-01 user request: all backgrounds white except hero, ink, madder #B4232E, indigo #1E2A5A, saffron #E9B23A = primary action ONLY). Wrap a migrated page's root in `className="loom"`; `loom-dark` for indigo/madder fields.
- Display font: Archivo Variable (wdth 112) via @fontsource-variable/archivo; body: Inter (self-hosted /public/fonts). Radius 2px, 1px thread rules, no glass/glow/gradient text.
- Home hero = Originkit hero-01 (src/components/originkit), kept in its own reference palette (mesh gradient, #010110 ink, charcoal pill CTAs) per user. `originkit add` upgrades Tailwind to v4 + rewrites postcss/index.css: always revert to v3.
- Shared pieces: components/loom/IkatField.tsx (SVG ikat pattern), lib/verify-sender.ts (official hiring domains check).

## 4. Engineering Decisions
- Decision: Loom tokens scoped to `.loom` instead of :root. Reason: un-migrated pages keep working until their phase. Date: 2026-12-01
- Decision: Keep every route/meta/SEO page; no invented claims (stats, testimonials, response times). Date: 2026-12-01

## 6. Current Work (redesign A→Z)
- Done (Phase 1): tokens, font, IkatField, Navbar, Footer, Home.
- Done (Phase 2): all public pages + SEOLayout (30 SEO pages) + InternalLinks. Shared primitives in components/loom/Page.tsx (LoomPage, PageHero, Section, btn, field, CloseBand, Skeleton, StateMessage) and components/loom/SenderCheck.tsx. Helmet/SEO blocks copied verbatim from old pages.
- Removed fabricated content: fake team members (Team fallback), fake result metrics (Projects fallback), "4.8/5 from 1,200+ reviews" badge (SEOLayout). Still present, awaiting user decision: self-served aggregateRating JSON-LD (4.9, 1100–1500 counts) and "98% trust score" in seo/IsSpeshwayLegit, SpeshwayJobScamTruth, SpeshwayTrustScore, SpeshwayVerification.
- Done (Phase 3): admin. AdminLayout = indigo sidebar + cotton main; components/admin/AuthShell.tsx for Login/ForgotPassword; Dashboard = "needs attention" + inventory table. Admin manage pages restyle via shadcn tokens (no per-page rewrite). useLoomBody() puts `loom` on <body> so portals (dialogs/sheets/toasts) are themed. TS errors in Manage* fixed (tsc clean except a trivial ParallaxHero directive).
- Next: Phase 4 finish review (impeccable-finish-reviewer) + DESIGN.md (impeccable-documenter); then commit/deploy when user asks.
- Remove legacy .glass/.text-gradient utilities in index.css once no page uses them.

## 7. Known Issues
- 2026-12-01: CORS errors were an nginx/Cloudflare-Flexible redirect loop on webs.speshwayhrms.com; fixed by serving X-Forwarded-Proto https requests on the port-80 block. Prefer Cloudflare SSL "Full (strict)".

## 12. Last Updated
2026-12-01
