# PrereqPilot — Tech stack

## Application

- **Next.js 16** (App Router). `proxy.ts` refreshes sessions and protects routes listed in `src/lib/routes.ts`.
- **React 19** with the React Compiler.
- **TypeScript 7** for type checking (`tsc`), with the TypeScript 6 package for tools that need its API.
- **Zod 4** and **react-hook-form** for validation and forms.

## Styling

SCSS modules. Design tokens are CSS custom properties in `src/styles/base/_tokens.scss`, and shared page patterns are mixins in `src/styles/shared/_app.scss`. Fonts are Inter (text) and Space Grotesk (headings) through `next/font`; their variables are set on `<html>` so that `:root` tokens can read them. Light theme only.

## Data and sign-in

**Supabase**: PostgreSQL, Auth and Row Level Security.

## AI

**Claude API** through `@anthropic-ai/sdk`.

- Client and model choice: `src/lib/ai/claude.ts`
- Advisor, recommendations and roadmaps: `src/services/ai-advisor-service.ts`
- Transcript PDFs are sent to Claude directly; no separate PDF library
- Program import fetches pages through an SSRF guard (`safe-fetch.ts`)
- Per-instance hourly rate limits: `rate-limit.ts`

## Other

- **Resend** for contact email
- **Jest 30** and Testing Library
- **ESLint 10**
- **GitHub Actions** for CI
- **Vercel** for hosting
