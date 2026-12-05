# Gate 0 — repository audit

Checked on 2026-12-05, branch `nero/youthful-hamilton-iozzvi`. The current Next.js app was read, not changed. Every design-milestone file lives in `design/`, so no production code was touched.

## What exists

| Area | Current state |
|---|---|
| Framework | Next.js App Router, TypeScript, one global stylesheet (`app/globals.css`) |
| Routes | `/` (`app/page.tsx`), `/projects`, `/contact`, plus `POST /api/contact` |
| Redirects | `next.config.mjs` redirects legacy paths (e.g. `/work` → `/projects`). **Keep these when the IA moves to Work / Story / Proof / Lab / Contact.** |
| Content | Everything is hard-coded in `lib/data.ts`: projects, achievements, socials |
| Components | `Nav`, `Footer`, `BootTerminal` (a sessionStorage boot screen), `Orb` (an SVG robot arm), `ProjectCard`, `ProjectExplorer`, `ProjectVisual` |
| Contact API | Zod schema, a hidden `company` honeypot (must be empty), the client IP hashed with sha256 plus a salt, a limit of 4 messages per hour per hash, and a table it creates on first run. **This behaviour has to survive the redesign unchanged.** The new form only restyles it (see `milestone/states.html` §03). |
| Secrets | `.env.example` holds placeholders only. No `.env` file was opened. |

## Must fix before the new site ships

### Privacy: the live site publishes things the handoff forbids

| What | Where |
|---|---|
| Exact age ("15-year-old") | `app/page.tsx` hero copy |
| City (Darkhan) | hero copy, `Footer.tsx`, `BootTerminal.tsx` prompt (`nero@darkhan`) |
| Personal phone number | `Footer.tsx`, and the `Phone` entry in `lib/data.ts` socials |
| Personal email in the footer | `Footer.tsx`, `lib/data.ts`. The owner should decide which address is public (owner question 5). |

The design milestone already avoids all of these. The hero says "student founder · Mongolia" and gives no age, city or phone.

### Unverified claims shown as fact

| Claim | Where | Status |
|---|---|---|
| "Mongolia's youngest founder" | hero chip + achievements | No source. Remove, or replace with something checkable. |
| "30+ builds & prototypes" | hero chip + stat row | It is a count, but nobody has checked it. Use the real project list instead. |
| HZ U18 cybersecurity — 2nd | stat row + achievements | Legacy claim. Draft until a certificate or official result exists. |
| National AI Engineering — #34 | stat row + achievements | Same as above. |
| AITU International CTF — Top 150 | stat row + achievements | Same as above. |

The proof section of the new site starts empty and only fills from records marked `source-verified` or attributed `owner-reported`, per `PROOF_AND_CREDENTIALS.md`.

### Dangerous script

`VERIFY_AND_PUSH.ps1` deletes `node_modules`, `.next` and the lockfile, renames the current branch to `main`, then runs `git push -u origin main --force`. Run from the wrong branch, it overwrites `main` on GitHub. **Recommendation:** delete it, or change it to push the current branch without `--force`. It was not changed here because it is outside the design milestone's scope.

## What carries forward

- The contact route, exactly as it works today.
- Public URLs and redirects.
- Real project repositories as the source of project facts and assets (see `asset-manifest.md`).
- The social handles already public on the site (X, Instagram, GitHub).
