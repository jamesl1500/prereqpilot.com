# PrereqPilot

PrereqPilot helps students preparing for health-professions and graduate programs see which prerequisites they have met, what their GPA looks like, and what to take next.

## Features

**Students**
- Courses by institution and term, overall and science GPA, CSV export
- Transcript import from PDF
- Program requirements, matching, and import from a program web page
- Term-by-term roadmap that can be saved as an academic plan
- Application tracker with deadlines and checklists
- What-if scenarios and an AI advisor

**Institutions**
- Institution profile, course catalog, programs and prerequisites, staff, application overview

**Public**
- Free GPA, science GPA, target GPA and prerequisite tools
- Pathway pages, guides, FAQ and a no-signup demo

## Tech stack

Next.js (App Router), React, TypeScript, SCSS modules, Supabase, the Claude API and Jest. See [TECH_STACK.md](TECH_STACK.md).

## Getting started

```bash
git clone https://github.com/jamesl1500/prereqpilot.com.git
cd prereqpilot.com
npm install
cp .env.example .env
npm run dev
```

Then open http://localhost:3000.

### Environment variables

[.env.example](.env.example) lists them all. The main ones:

| Variable | Needed for |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` | Database and sign-in |
| `ANTHROPIC_API_KEY` | AI advisor, transcript import, program import, roadmaps |
| `ANTHROPIC_MODEL` | Optional; defaults to `claude-opus-5-5` |
| `RESEND_API_KEY`, `CONTACT_FROM_EMAIL` | Contact form email |

### Database

Migrations are in [supabase/migrations](supabase/migrations). For local development use the Supabase CLI (`npx supabase start`, then `npx supabase db reset`, which erases local data).

## Scripts

| Command | Does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build and server |
| `npm run typecheck` | Type check |
| `npm run lint` | ESLint |
| `npm test` | Jest tests |

## Project structure

```
proxy.ts            Session refresh and route protection
src/app/            Pages and API routes
src/components/     UI components
src/content/        Pathway, tool, guide and FAQ copy
src/lib/            GPA, matching, SEO, AI client and other utilities
src/services/       Data and AI services
src/styles/         Design tokens, shared mixins, SCSS modules
supabase/           Migrations
docs/               SEO audit
```

## Limits worth knowing

- Transcript uploads are limited to 4 MB.
- AI rate limits are held in memory, so each server instance counts separately.
- Pathway prerequisite lists describe typical requirements, not any particular program's.

## Contact

Maintained by James Latten. Use GitHub Issues for bugs and feature requests.
