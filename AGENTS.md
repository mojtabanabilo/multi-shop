# AGENTS.md

Instructions for AI coding agents working in this repository. Read this file fully before making any change.

## 1. Project overview

This repo is the **shopkeeper dashboard (CMS panel)** of a multi-shop platform.

- Shopkeepers sign in and enter their shop/store information through a backend REST API.
- A separate public site (NOT in this repo) later fetches that data and renders it as the shopkeeper's own website.
- The platform is meant to be monetizable and to support many business types over time. The first business model being built is **"Sell"** (products -> cart -> checkout).
- Current status: authentication (OTP login and password login) is finished. The dashboard is being built now.
- The UI is **Persian (fa), right-to-left (RTL)**.
- The backend was AI-generated. Its OpenAPI spec is `multishop_openapi.json`. Treat the spec as the source of truth for endpoints and types, but verify against real responses and do not assume the backend is perfect.
- API base URL comes from `VITE_API_BASE_URL` (see `.env.development`).

## 2. Hard rules (never violate)

1. **No Git access.** Do not run any `git` command (status, diff, log, add, commit, stash, checkout, reset, etc.), do not read or modify the `.git` directory, and do not edit `.gitignore`. The owner handles version control. Because you cannot show a diff, always end your work with an explicit list of the files you created, modified, or deleted.
2. **Never read, print, or modify secrets.** Do not open or change `.env*` files unless explicitly asked. Never log tokens, OTP codes, phone numbers, or other personal data.
3. **Do not add, remove, or upgrade dependencies** without asking first. Never hand-edit `package-lock.json`. The package manager is **npm**.
4. **Do not touch** `.agents/skills/**` or `skills-lock.json`.
5. **No destructive commands.** No recursive deletes outside build artifacts, no commands that modify anything outside this repository.
6. **No write requests to the real backend** (POST/PUT/PATCH/DELETE) from scripts or tests unless explicitly asked.
7. Do not rename or move existing files/folders unless explicitly asked (see "Known quirks").

## 3. Commands

| Task                          | Command                                  |
| ----------------------------- | ---------------------------------------- |
| Dev server                    | `npm run dev` (port 5173, `strictPort`)  |
| Type-check + production build | `npm run build` (`tsc -b && vite build`) |
| Lint                          | `npm run lint`                           |

- There is no test runner configured. Do not add one without asking.
- Before finishing any task, run `npm run lint` and `npm run build`, and fix every error your change caused. If something fails for a reason unrelated to your change, report it instead of silently fixing it.
- Do not leave a dev server running after you finish.

## 4. Tech stack

- **React 19** + **TypeScript 6** + **Vite 8** (SPA, client-side only; no SSR, no Next.js, no React Server Components)
- **Tailwind CSS v4** (CSS-first config in `src/global.css`; there is no `tailwind.config.*`) with `tw-animate-css`
- **shadcn/ui** (`components.json`, style `base-nova`) built on **`@base-ui/react`**, not Radix
- **lucide-react** for icons
- **react-router-dom v7** for routing
- **@tanstack/react-query v5** (+ devtools) for server state
- **zustand v5** for client state (auth store)
- **axios** for HTTP, **js-cookie** for cookie access
- **react-hook-form** + **zod v4** + **@hookform/resolvers** for forms and validation
- **react-toastify** for notifications (wrapped in `src/lib/toast`)
- Fonts: **Dana** and **DanaFaNum** (self-hosted in `public/fonts`) for Persian; `@fontsource-variable/geist` for Latin text
- ESLint 10 with `typescript-eslint`, `react-hooks`, and `react-refresh` plugins

## 5. Architecture

Feature-based structure. Path alias: `@/` -> `src/`. Always use it instead of long relative imports.

```
src/
  app/            App shell: App.tsx, ErrorBoundary, layouts/, routes/ (constants.ts, router.tsx, guards/)
  components/ui/  shadcn primitives (generated; see UI rules)
  features/<name>/
    api/          endpoints.ts, queries.ts, hooks.ts, constants.ts, ...
    model/        schemas.ts (zod), types.ts
    index.ts      public API of the feature
  pages/<name>/   Thin route-level pages that compose features
  hooks/          Shared hooks (e.g. useBaseMutation)
  lib/            api/ (axios instance, interceptors, tokenStorage), react-query/, toast/, utils.ts
  shared/         Small shared components (e.g. PageLoader)
  stores/         zustand stores (auth.store.ts)
  utils/          Pure helpers (e.g. jwt.ts)
  types/          Global types
  config/         App configuration
```

Rules:

- **`features/login` is the reference implementation.** When building a new feature, mirror its structure, naming, and patterns.
- Each feature owns its API calls, types, schemas, and hooks. Other code imports a feature **only through its `index.ts`**, never by reaching into its internals.
- Features must not import from other features' internals. If two features need the same thing, move it to `shared/`, `lib/`, `hooks/`, or `utils/`.
- Pages stay thin: layout + composition of feature components. Business logic belongs in features.
- Login-related session logic stays inside the `login` feature. Do not create a separate `auth` feature. The global auth state lives in `stores/auth.store.ts`.
- The hooks file of a feature is named `hooks.ts`.
- Keep business-type-specific code (e.g. the "Sell" model: products, categories, cart, orders) in its own feature folders so other business types can be added later without touching shared layers.
- Components: PascalCase file names. Hooks: `useX.ts`. Other files: lowercase / camelCase consistent with neighbours.

## 6. Routing

- Route paths are defined in `src/app/routes/constants.ts`. Never hardcode path strings in components.
- Routes are registered in `src/app/routes/router.tsx`. Protected routes use `RequireAuth`, guest-only routes use `GuestOnly` (both based on the zustand auth store).
- Dashboard pages should be lazy-loaded (`React.lazy` / route-level lazy) and show `shared/PageLoader` while loading.

## 7. Data fetching and API

- All HTTP goes through the axios instance in `src/lib/api`. Never use raw `fetch` or a new axios instance in components or features.
- Endpoint URLs live in the feature's `api/endpoints.ts`.
- Server state is managed by React Query. Query keys and query definitions live in `api/queries.ts`; mutations go through `hooks/useBaseMutation` and are exposed from `api/hooks.ts`.
- Do not copy server data into zustand. Zustand is for client-only state.
- Invalidate or update the relevant queries after mutations.
- Do not change `interceptors.ts`, `tokenStorage.ts`, or token refresh/session logic unless the task explicitly requires it. Tokens are handled only through `lib/api/tokenStorage`.
- Show success/error feedback through `src/lib/toast`; shared messages live in `lib/toast/messages.ts`.
- Types for API payloads go in `model/types.ts` and must match `multishop_openapi.json`. If the spec and the real behaviour disagree, stop and report it.

## 8. Forms and validation

- Use `react-hook-form` with `zodResolver`. Zod schemas live in `model/schemas.ts`; derive types with `z.infer`.
- Validation messages are in Persian.
- Use shadcn form primitives (`Input`, `Label`, `Select`, `Checkbox`, `Switch`, `Textarea`, `Dialog`, `Button`, `Card`) before inventing new ones.
- Client validation is for UX only. The backend is the authority.

## 9. UI, styling, and RTL

- `index.html` sets `lang="fa" dir="rtl"`. Everything must work correctly in RTL.
- **Use logical Tailwind utilities**: `ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`, `text-start`, `text-end`, `border-s`, `rounded-s`, etc. Avoid `left/right`, `ml/mr`, `pl/pr`, `text-left/right` unless there is a deliberate reason.
- Flip directional icons (chevrons, arrows) for RTL. Check animations and slide-in directions too.
- `components.json` has `"rtl": false`, so generated shadcn components may contain physical left/right classes. Check and fix them when you use or add a component.
- shadcn here is built on **Base UI**. Do not use Radix-specific APIs such as `asChild`; follow the existing components and the Base UI API (for example the `render` prop).
- Use the existing `cn` helper from `@/lib/utils` for class merging. Do not import from the npm package named `cn`.
- Prefer composing existing `components/ui` primitives. Edit generated files in `components/ui` only when necessary, keep edits minimal, and mention them in your final report. Add new shadcn components with the shadcn CLI only after asking.
- Design tokens (colors, radius, fonts) come from `src/global.css`. Do not introduce new colors, fonts, or a new visual language. Use the existing Dana / DanaFaNum fonts (DanaFaNum renders Persian digits). Do not add CDN fonts or external assets.
- All user-facing text is Persian. All code, identifiers, comments, and commit-style summaries are English.
- Every data view needs loading, empty, and error states.
- Mobile-first and responsive. Keep keyboard accessibility and visible focus states. Use semantic HTML and proper labels.
- Icons come from `lucide-react` (named imports).

## 10. TypeScript and code style

- Write as if strict mode were on: no `any` (use `unknown` and narrow), no unnecessary non-null assertions, handle `undefined`/`null` explicitly.
- `verbatimModuleSyntax` is on: use `import type { ... }` for type-only imports.
- `erasableSyntaxOnly` is on: **no `enum`, no `namespace`, no constructor parameter properties**. Use union types or `as const` objects.
- `noUnusedLocals` / `noUnusedParameters` are on: do not leave unused code behind.
- Prefer function components and hooks. Keep components small and focused.
- The React Compiler is not enabled: do not scatter `useMemo`/`useCallback`/`memo` by default; add them only where there is a measurable or obvious reason.
- Do not add comments that restate the code. Comment only the "why" when it is not obvious.
- Do not leave `console.log` in code.

## 11. Security

- Never use `dangerouslySetInnerHTML` with API-provided content.
- Do not put secrets in `VITE_*` variables (they are public in the bundle).
- Do not store tokens anywhere except through `tokenStorage`.
- Do not log or display sensitive data in toasts, errors, or the console.

## 12. Skills available in `.agents/skills`

- **frontend-design**: use when building new pages or components. It must still respect the existing design tokens and RTL rules above.
- **vercel-react-best-practices**: React performance guidance. This project is a client-only Vite SPA, so **ignore the server/RSC/SSR/Next.js-specific rules** (`server-*`, hydration, API routes) and apply the rest where relevant.
- **web-design-guidelines**: use to review UI and accessibility of finished screens.
- **webapp-testing**: Playwright-based checks against the local dev server (`http://localhost:5173`). Use only when asked to verify UI behaviour. Never run write operations against the real backend, and keep screenshots/artifacts outside `src/`.

## 13. Working agreement

1. Read the neighbouring code and the `login` feature before writing new code. Match existing patterns.
2. Make small, focused changes. Do not refactor unrelated code or reformat files you are not changing.
3. If a requirement or API contract is ambiguous, ask instead of guessing business rules.
4. Final message format: what you did, the list of files created/modified/deleted (since Git is off-limits), how to verify it manually, and any open questions or risks.

## 14. Known quirks (do not "fix" unless asked)

- `src/lib/toast/inex.ts` (typo for `index.ts`) and `src/pages/not-found/NotFonudPage.tsx` (typo for `NotFoundPage`) have misspelled names. Existing imports depend on them. Do not rename without being asked; if asked, update every import.
- `components.json` has `rtl: false` even though the app is RTL (see UI rules).
