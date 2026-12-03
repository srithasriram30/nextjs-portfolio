# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `npm run dev` — start the dev server at http://localhost:3000
- `npm run build` — production build (also runs type checking)
- `npm run start` — serve the production build
- `npm run lint` — ESLint (flat config in `eslint.config.mjs`, using `eslint-config-next` core-web-vitals + typescript presets)

There is no test framework set up yet.

## Architecture

A freshly bootstrapped Next.js 16 / React 19 App Router project (TypeScript, strict mode). Everything lives under `app/`; there is no `src/` directory. The `@/*` import alias maps to the repo root.

Things that differ from older Next.js setups and are easy to get wrong:

- **Cache Components is on** (`cacheComponents: true` in `next.config.ts`), along with `partialPrefetching`. Data fetching and dynamic APIs follow the Cache Components model (`"use cache"`, `<Suspense>` boundaries for dynamic data) rather than the old `fetch` cache / route segment config (`export const dynamic`, `revalidate`).
- **Tailwind CSS v4 runs through a Turbopack loader**, not PostCSS: `next.config.ts` routes `*.css` through `@tailwindcss/turbopack`, and there is no `postcss.config` or `tailwind.config`. Theme tokens are declared in CSS with `@theme inline` in `app/globals.css` ("Editor's desk" palette: paper/ink plus a `marker` yellow reserved for the active tab and focus). Fonts come from `next/font` in `app/layout.tsx`: Hanken Grotesk (`font-sans`, body) and Bricolage Grotesque (`font-display`, headings/wordmark). Light/dark is class-based via `next-themes` (`components/theme-provider.tsx`, toggle in `components/theme-toggle.tsx`), defaulting to the system setting.
- **Public portfolio on `/`** renders user `PORTFOLIO_USER_ID` (1) from `lib/portfolio.ts`: a `"use cache"` read with a plain anon Supabase client, tagged `portfolio-<id>`. Every save in `server-actions/users.ts` calls the `refreshPortfolio` server action (`server-actions/portfolio.ts`, `updateTag`) so edits show immediately. Section components live in `app/_components-app/`. The old entry page is at `/start`.
- **Supabase RLS policies** are kept as re-runnable SQL in `supabase/policies/` and applied by hand in the Supabase SQL editor (the app only has the publishable key). `contact-us.sql` lets anon visitors insert contact messages and owners read/delete their own.
- **Typed route props**: layouts/pages use the globally generated helpers such as `LayoutProps<"/">` and `PageProps<...>` (types generated into `.next/types`), rather than hand-written prop types.

## Working agreements

### Clarify before coding
Do not start writing code as soon as a prompt arrives. First ask at least 5 questions (more if needed) to fully understand the required code — scope, behavior, UI/UX, data, edge cases, constraints. If any answer is unclear or incomplete, ask follow-up questions until it is. Only begin implementation once the requirements are understood.

### Prompt log
Record every user prompt and its result in [`project-docs/myPrompts.txt`](project-docs/myPrompts.txt). Append a new entry for each prompt (never rewrite earlier entries) using the format already in that file: date, the prompt verbatim, and a concise summary of the result (files changed, decisions made, questions asked/answered).
