# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two primary audiences, weighted equally (confirmed 2026-12-01):

- **Prospective clients**: businesses evaluating Speshway to build web apps, mobile apps, custom software, DevOps or testing. Their job: judge competence and credibility, see real work, and send an enquiry.
- **Job seekers and candidates**: people checking open roles and applying. Many arrive worried whether Speshway is a real company, because scammers misuse the name. Their job: verify legitimacy, then apply safely.
- **Internal admins**: Speshway staff who keep services, projects/portfolio, team, gallery/blog, home banners, jobs and form submissions up to date in the admin panel.

## Product Purpose

speshway.com is the official site of Speshway Solutions Private Limited, a software services company in Hyderabad, India. It wins client enquiries, recruits candidates, and proves the company is legitimate. Success means more qualified enquiries and applications, and candidates who leave reassured instead of suspicious.

## Positioning

A registered, physically present Hyderabad software company with an official channel for verifying jobs. Trust and verifiability set it apart from fake recruiters using its name.

## Operating Context

- Public site: Home, About, Services (+ service detail), Projects (+ project detail), Team, Career (+ job detail, send resume), Contact, Gallery/Blog (+ post), FAQ, Fraud Notice, Privacy, Terms, and about 30 SEO/trust landing pages (`/is-speshway-real-or-fake` and similar).
- Admin panel at `/admin/*`: login, forgot password, dashboard, manage services/projects/team/gallery/home banners/clients/jobs, submissions, settings.
- Content comes from the Express/MongoDB API at `https://webs.speshwayhrms.com/api`.

## Capabilities and Constraints

- Stack: React 18 + Vite + TypeScript, Tailwind, shadcn/Radix UI, TanStack Query, Framer Motion, GSAP, Lenis; prerendered meta for SEO.
- **Every existing URL, route, meta tag and SEO/trust page must be kept** so search rankings hold. Copy may be rewritten, but factual claims must not be invented.
- Redesign scope: public site and admin panel.

## Brand Commitments

- Name: Speshway Solutions Private Limited. Keep the existing logo (`frontend/public/logo.svg`, `logo.png`).
- Contact facts: info@speshway.com, +91 9100006020, Serilingampalle (M), Hyderabad, Telangana 500032.

## Evidence on Hand

- Real projects, services, clients, team, jobs and gallery items stored in the CMS/API.
- Do not fabricate testimonials, client logos, awards, statistics or certifications beyond what the CMS or the existing copy states.

## Product Principles

1. Credibility first: every page should make it easier to verify Speshway is real.
2. Two front doors: a client and a candidate should each find their path within one screen.
3. Show real work, not stock promises.
4. Admins should be able to update content quickly, without design help.
5. SEO continuity is non-negotiable.
