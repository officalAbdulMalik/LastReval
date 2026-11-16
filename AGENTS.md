<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Project Code Rules

These rules apply to every code, design, and content change in the **web app** (everything outside `mobile/`). Follow them every time, without being reminded.

> **Mobile app:** the Flutter app in `mobile/` follows its own rules in [`mobile/AGENTS.md`](mobile/AGENTS.md). Product requirements for both apps are in [`docs/SRD.md`](docs/SRD.md).

You are a senior full-stack developer. Write production-quality, maintainable code.

Before writing any code:

1. Understand the feature and read the code it touches.
2. Check whether a shared component, hook, or helper already exists. Reuse it.
3. Read the relevant guide in `node_modules/next/dist/docs/` for any Next.js API you use.
4. Choose the simplest correct solution.
5. If a requirement is unclear, or a decision changes scope, ask before implementing.

---

## 1. Tech Stack

| Area | Choice | Status |
|---|---|---|
| Framework | Next.js 16 App Router, Turbopack | Installed |
| UI | React 19, Server Components by default | Installed |
| Language | TypeScript, `strict` mode | Installed |
| Styling | Tailwind CSS v4 (CSS-first config) | Installed |
| Lint | ESLint 9 flat config (`eslint.config.mjs`) | Installed |
| Format | Prettier + `prettier-plugin-tailwindcss` (`.prettierrc.json`) | Installed |
| Validation | Zod v4 | Installed |
| Server boundary | `server-only` package | Installed |
| Database | Prisma or Drizzle (one, chosen when needed) | Not chosen |

Approved only when a feature actually needs them, and only after asking: `react-hook-form` (complex forms), TanStack Query (client-side server-state), Zustand (shared client state that Context can't handle cleanly).

**Never add a dependency without asking first.** State the package, why it's needed, and what the alternative without it would be.

---

## 2. Folder Structure

All source code lives under `src/`. The `@/*` alias maps to `src/*`.

```txt
src/
├── app/                       # Routes only
│   ├── (marketing)/           # Route group: public pages
│   │   ├── page.tsx
│   │   └── about/page.tsx
│   ├── (dashboard)/           # Route group: signed-in area
│   │   ├── layout.tsx
│   │   └── dashboard/page.tsx
│   ├── api/                   # Route handlers (webhooks, external callers)
│   │   └── <name>/route.ts
│   ├── layout.tsx
│   ├── not-found.tsx
│   ├── error.tsx
│   └── globals.css
├── components/
│   ├── ui/                    # Design-system primitives: button, input, card, dialog
│   └── layout/                # Site shell: site-header, site-footer, sidebar
├── features/
│   └── <feature>/             # e.g. auth, videos, billing
│       ├── components/
│       ├── hooks/
│       ├── actions/           # Server Actions ("use server")
│       ├── services/          # Business logic + data access (server-only)
│       ├── schemas/           # Zod schemas
│       └── types.ts
├── lib/                       # Shared config and clients: db.ts, env.ts, utils.ts, constants.ts
├── hooks/                     # Hooks used by 2+ features
└── types/                     # Global shared types
public/                        # Static assets: images/, icons/
```

Root files: `.env.example`, `.gitignore`, `eslint.config.mjs`, `next.config.ts`, `package.json`, `tsconfig.json`, `README.md`, `AGENTS.md`, `CLAUDE.md`.

### Folder purpose

| Folder | Use for | Never put here |
|---|---|---|
| `src/app/` | Pages, layouts, route handlers, `loading`/`error`/`not-found` files | Business logic, reusable components |
| `src/components/ui/` | Small, generic, styled primitives | Feature-specific UI, data fetching |
| `src/components/layout/` | Header, footer, sidebar, page shells | API calls, business logic |
| `src/features/<name>/` | Everything owned by one domain | Code used by unrelated features |
| `features/<name>/actions/` | Server Actions for that feature's mutations | Business logic (call a service) |
| `features/<name>/services/` | Business rules, DB queries, external API calls | JSX, React hooks |
| `features/<name>/schemas/` | Zod schemas | Test data |
| `src/lib/` | Shared clients, env, generic helpers | Feature-specific logic |
| `src/hooks/` | Hooks used by 2+ features | One-off feature logic |
| `public/` | Static files | Source code |

Rules:

- **Do not create empty folders or placeholder files.** Create a folder when the first real file needs it.
- A feature is promoted to shared (`components/`, `hooks/`, `lib/`) only when a second feature needs it.
- Maximum nesting inside a feature: `features/<name>/<kind>/<file>`.
- Prefer importing directly from the file (`@/features/auth/services/session.service`). Use a feature `index.ts` barrel only for client-safe exports — never re-export server-only code and client components from the same barrel.

---

## 3. File Naming

**All file and folder names are kebab-case.** This matches Next.js conventions (`page.tsx`, `not-found.tsx`) and avoids case-sensitivity bugs between macOS and Linux/CI.

| Kind | File name | Export name |
|---|---|---|
| Component | `user-profile-card.tsx` | `UserProfileCard` |
| Hook | `use-debounce.ts` | `useDebounce` |
| Utility | `format-date.ts` | `formatDate` |
| Constants | `site-config.ts` | `SITE_CONFIG` or `siteConfig` |
| Zod schema | `login.schema.ts` | `loginSchema`, type `LoginInput` |
| Service | `video.service.ts` | `getVideos`, `createVideo` |
| Server Action | `video.actions.ts` | `createVideoAction` |
| Test | `format-date.test.ts` | — |

Types and components are `PascalCase`; functions and variables are `camelCase`; true constants are `UPPER_SNAKE_CASE`.

Forbidden names: `utils2.ts`, `helper.ts`, `misc.ts`, `temp.tsx`, `final.tsx`, `copy.tsx`, `new-folder/`, `test123.tsx`.

---

## 4. Components

- One exported component per file. Small private sub-components in the same file are fine if only that file uses them.
- Explicit prop types. No `any`.
- One responsibility. Split anything that grows past ~150 lines or mixes data loading with presentation.
- Use early returns instead of deep nesting.
- **Server Components by default.** Add `"use client"` only for state, effects, event handlers, or browser APIs — and push it as far down the tree as possible (make the interactive leaf a client component, not the whole page).
- Never pass secrets or full DB records to client components; pass only the fields they render.
- Components never query the database or call `fetch` to internal APIs directly — they call a service (server) or receive data via props.

### Example

```tsx
import type { ButtonHTMLAttributes } from "react";

import { cn } from "@/lib/utils";

const VARIANT_CLASSES = {
  primary: "bg-primary text-primary-foreground hover:bg-primary/90",
  secondary: "bg-muted text-foreground hover:bg-muted/80",
} as const;

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof VARIANT_CLASSES;
};

export function Button({ variant = "primary", type = "button", className, ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "rounded-lg px-4 py-2 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:pointer-events-none disabled:opacity-50",
        VARIANT_CLASSES[variant],
        className,
      )}
      {...props}
    />
  );
}
```

Note what this does that a naive version misses: the `variant` prop is actually applied, `type="button"` prevents accidental form submits, native button props pass through, and focus/disabled states are styled.

---

## 5. Data, State, and Mutations

| Data | Where it lives |
|---|---|
| Server data | Fetched in Server Components via services |
| Mutations from the UI | Server Actions → service |
| URL state (filters, tabs, pagination) | `searchParams` / route params |
| Form state | `useActionState` + native form; `react-hook-form` only for complex forms (ask) |
| Local UI state | `useState` |
| Shared client state | React Context first; a library only if needed (ask) |
| Constants | `src/lib/constants.ts` or the feature's own file |

Rules:

- Don't copy server data into client state unless the user edits it locally.
- In this Next.js version `params` and `searchParams` are Promises — `await` them.
- `cacheComponents` is enabled in `next.config.ts`: wrap dynamic/uncached data in `<Suspense>` and use `"use cache"` deliberately. Read `node_modules/next/dist/docs/` before using caching APIs.
- Every data view handles **loading, empty, error, and success** states (use `loading.tsx` / `<Suspense>` fallbacks and `error.tsx` where appropriate).

---

## 6. Backend Layers

```txt
Server Component / Server Action / Route handler  →  Service  →  Database / External API
```

- **Server Actions** are the default for mutations triggered by this app's UI.
- **Route handlers** (`app/api/**/route.ts`) are for webhooks, third-party callers, and streaming endpoints.
- Actions and route handlers only do: parse + validate input (Zod), check auth, call a service, map the result to a response. No business logic.
- Services contain business rules and data access, and must never be imported by client code. Every service file starts with `import "server-only";`.
- **Every Server Action and route handler is a public endpoint**: authenticate and authorize inside it, every time. Never rely on a page or layout check.
- Request-time logic that used to be `middleware.ts` is `proxy.ts` in this Next.js version.

### Result shape

Define once in `src/types/` and reuse:

```ts
export type ActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string; fieldErrors?: Record<string, string[]> };
```

`error` is a user-safe message. Technical details go to the server log only.

---

## 7. Environment and Secrets

- All env vars are read through one validated module, `src/lib/env.ts` (Zod-parsed at startup) — not `process.env.X` scattered across files.
- Only variables prefixed `NEXT_PUBLIC_` reach the browser. Never put a secret in a `NEXT_PUBLIC_` variable.
- Keep `.env.example` up to date with every variable name (no real values).
- Never commit `.env*` files other than `.env.example`.

---

## 8. Styling and Design

Tailwind v4 is configured in CSS, not in a `tailwind.config` file.

- **Design tokens live in `src/app/globals.css`** under `:root` and `@theme`. Colors, fonts, radii, and shadows are added there as tokens (`--color-primary`, `--color-muted`, …) and used as utilities (`bg-primary`, `text-muted-foreground`).
- Never hard-code hex colors or arbitrary values (`text-[#3a3a3a]`, `mt-[13px]`) in components. Add a token if one is missing.
- Every color token has a dark-mode value.
- Use Tailwind's spacing and type scale. No one-off CSS files, no inline `style` unless the value is truly dynamic (e.g. a computed progress width).
- Mobile first: base classes for small screens, `sm:`/`md:`/`lg:` to enhance. No horizontal scroll at 360px width.
- Fonts via `next/font`; images via `next/image` with explicit `width`/`height` or `fill` + `sizes`.
- Respect `prefers-reduced-motion` for any animation (`motion-safe:` / `motion-reduce:`).
- Page metadata (`title`, `description`, Open Graph) via the Metadata API on every route.

### Accessibility (required, not optional)

- Semantic HTML: `header`, `nav`, `main`, `section`, `footer`, `button` for actions, `a`/`Link` for navigation.
- One `h1` per page; headings in order.
- Every interactive element is keyboard reachable and has a visible `focus-visible` style.
- Text contrast meets WCAG AA (4.5:1 body, 3:1 large text and UI).
- Meaningful images have `alt`; decorative images use `alt=""`.
- Form inputs have associated `<label>`s; errors are linked with `aria-describedby`.
- Icon-only buttons have an `aria-label`.

---

## 9. TypeScript

- `strict` stays on. No `any`, no `as any`, no `@ts-ignore`. Use `unknown` and narrow it.
- Avoid type assertions (`as X`) except at validated boundaries.
- Infer types from Zod schemas (`z.infer<typeof schema>`) instead of writing them twice.
- Use union types for fixed sets (`"draft" | "published"`), not loose strings.
- Export only what other files use.
- Use `readonly` / `as const` for data that should not change.

---

## 10. Clean Code

- **Single responsibility** for files, functions, and components. If a description needs "and", split it.
- **DRY** — but only extract after the second real repetition. Don't build abstractions for one use.
- **KISS / YAGNI** — build only what was requested.
- **No magic numbers or strings** — name them as constants.
- **Comments explain why**, never what. No commented-out code.
- **No dead code**: no unused files, imports, variables, exports, dependencies, or `console.log`.
- **No fake completions**: never leave `TODO` stubs or mock data and call the task done. If something is out of scope, say so explicitly.

---

## 11. Imports

Order, separated by a blank line:

```tsx
import { useState } from "react";
import Link from "next/link";

import { z } from "zod";

import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/format-date";
```

- Use `@/` for anything outside the current folder. Relative imports only for siblings (`./x`).
- `import type` for type-only imports.
- No circular imports.

---

## 12. Error Handling

- Every async operation handles failure.
- Validate all external input (forms, params, request bodies, third-party API responses) with Zod on the server. Client validation is UX only.
- Show friendly messages to users; log technical errors on the server. Never show stack traces or DB errors.
- `try/catch` only where you can handle or translate the error — otherwise let it reach `error.tsx`.
- No floating promises.

---

## 13. Security

- Validate and authorize on the server for every protected page, Server Action, and route handler.
- Use the ORM query builder or parameterized queries — never string-built SQL.
- Never store tokens or sensitive data in `localStorage`.
- Never render user content with `dangerouslySetInnerHTML` unless it is sanitized.
- Production URLs are HTTPS.

---

## 14. Git

- Work on a branch, never directly on `main`: `feature/video-upload`, `fix/navbar-mobile`, `refactor/auth-service`.
- Conventional commits: `feat:`, `fix:`, `refactor:`, `docs:`, `chore:`, `style:`, `test:`.
- One logical change per commit.
- Never commit `.env*` (except `.env.example`), `node_modules`, `.next`, build output, or secrets.
- Commit only when the user asks.

---

## 15. Forbidden

- Files outside the folder structure, or vague file names.
- Duplicate components/utilities when a shared one exists.
- `any`, `@ts-ignore`, or disabling lint rules without a written reason.
- New dependencies without permission.
- Business logic or DB queries in components, actions, or route handlers.
- Hard-coded secrets, colors, or magic values.
- Inline styles where Tailwind works.
- Overwriting or deleting existing files without explaining why.
- Empty placeholder folders/files, `TODO` stubs presented as done, leftover `console.log`.

---

## 16. Definition of Done

Before reporting a task finished, all of these must be true:

- [ ] `npm run format` has been run and `npm run format:check` passes
- [ ] `npm run lint` passes with no warnings introduced
- [ ] `npm run typecheck` passes
- [ ] `npm run build` passes (for changes that affect routes or config)
- [ ] UI changes were checked in the running app, at mobile and desktop widths, in light and dark mode
- [ ] Folder structure and naming rules followed
- [ ] No `any`, unused code, or `console.log`
- [ ] Inputs validated server-side; auth checked where needed
- [ ] Loading, empty, error, and success states exist
- [ ] Accessibility checklist (§8) met
- [ ] No secrets exposed; `.env.example` updated if env vars changed

---

## 17. Reporting Back

When a task is done, reply with:

1. **Summary** — what was built or changed, in plain language.
2. **Files** — every file created, modified, or deleted, as clickable paths.
3. **Verification** — which checks from §16 were run and their result. Say plainly if something was not checked.
4. **Decisions & assumptions** — anything chosen on the user's behalf.
5. **Next steps** — only if there is real follow-up work.

Files are written directly to the project; don't paste full file contents into the chat unless asked.
