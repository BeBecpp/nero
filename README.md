# Nero_404 Founder Portfolio

A focused founder portfolio for **Bayarbayasgalan Enkhtulga / BeBe / Nero_404**.

Live site target: `https://nero-azure.vercel.app`

## Structure

The site intentionally uses only three public pages:

- `/` — founder profile, three featured projects, achievements, credentials, skills, milestones, and contact call-to-action
- `/projects` — searchable and filterable archive of curated public projects
- `/contact` — database-backed message form and direct social/contact links

Legacy routes redirect into the new structure.

## Positioning

- Mongolia's youngest founder
- 15-year-old high-school builder from Darkhan, Mongolia
- Practical AI, defensive security, robotics, computer vision, and product systems
- Junior CTF team lead at NOtFound_404
- Project-first portfolio: strong public proof is shown, low-value repository noise is hidden

## Featured projects

The home page highlights:

1. Dolly
2. HuruInk
3. Aura Guide

The Projects page contains a broader curated archive grouped into:

- AI Products
- Security
- Robotics & Hardware
- Education
- Creative & Systems

## Visual system

- premium obsidian editorial layout
- restrained cobalt accent
- short terminal boot sequence
- build-safe animated SVG robotics visual
- subtle circuit grids, scanning lines, joint diagrams, and 3D card depth
- no canvas runtime and no nullable canvas build error

## Tech stack

- Next.js 15
- React 19
- TypeScript
- PostgreSQL contact storage
- Zod validation
- CSS-only responsive design and visual effects

## Local development

```bash
npm install
npm run typecheck
npm run build
npm run dev
```

## Environment variables

Copy `.env.example` to `.env.local`:

```env
DATABASE_URL=postgresql://...
CONTACT_HASH_SALT=replace-with-a-long-random-value
```

The contact route creates the `contact_messages` table automatically on the first valid submission. It includes input validation, a honeypot, hashed-IP storage, and a simple hourly rate limit.

## Deploy

Push to `BeBecpp/nero`. Vercel will deploy the `main` branch automatically.

## Public links

- GitHub: https://github.com/BeBecpp
- LinkedIn: https://www.linkedin.com/in/bayarbayasgalan-enkhtulga-2219a13b9/
- X: https://x.com/nero_4040
- Instagram: https://www.instagram.com/nero_the_dev/
- Facebook: https://www.facebook.com/BeBetheDev/
- Team: https://notfound404.asuu.app/
- Email: bayarbayasgalanbb@gmail.com
- Phone: +976 8619 5522
