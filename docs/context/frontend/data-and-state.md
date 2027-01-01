# Frontend — data and state

How the frontends talk to the API and where every piece of state lives. Routes and prefetch: [`routing-and-rendering.md`](routing-and-rendering.md) §2.

---

## 1. Data flow

```text
Browser:  screen ─► hook (useQuery / useMutation) ─► queryOptions ─► api function(httpClient) ─► /api/* (same origin) ─► Next.js rewrite ─► apps/api
Server:   page   ─► queryClient.prefetchQuery(queryOptions(serverApi)) ─► API_URL/api/* with the user's cookie ─► dehydrate ─► HydrationBoundary
```

- **Same origin:** the browser calls `/api/*` on the web's own domain; `next.config.ts` rewrites to `API_URL`. Cookies are first-party, there is no CORS, and the API URL is never exposed.
- **Two HTTP clients, one interface.** `shared/api/httpClient.ts` (browser, axios) and `shared/api/serverApi.ts` (server, `fetch`, `server-only`, forwards the request cookies, no cache). Both expose `get/post/put/patch/delete<T>` and both turn errors into `ApiError`. API functions receive the client as their first parameter, so the same function serves the server prefetch and the browser.

```ts
// modules/map/apis/worldsApi.ts
export function getWorld(client: ApiClient, worldKey: string): Promise<WorldDetail> {
  return client.get<WorldDetail>(`/api/worlds/${worldKey}`);
}

// modules/map/hooks/worldQueryOptions.ts
export function worldQueryOptions(client: ApiClient, worldKey: string) {
  return queryOptions({
    queryKey: mapQueryKeys.world(worldKey),
    queryFn: () => getWorld(client, worldKey),
  });
}

// modules/map/hooks/useWorld.ts
export function useWorld(worldKey: string) {
  return useSuspenseQuery(worldQueryOptions(httpClient, worldKey));
}
```

## 2. Errors

- `ApiError { status, code, fields, meta, requestId }` mirrors the API problem shape ([`../backend/http.md`](../backend/http.md) §6).
- `useApiErrorMessage(error)` maps `code` → message key `errors.<code>`; unknown codes → a generic friendly message (KB 16 §7). Never raw server text.
- Form errors: `request.invalid` field paths map onto react-hook-form fields.
- `401` in the browser → redirect to `/sign-in` (except on auth screens). `entitlement.*` → the locked state of [`feature-access.md`](feature-access.md). `*.required` prerequisite codes → the screen's CTA (e.g. "Haz tu prueba de nivel").

## 3. React Query rules

- One `getQueryClient()`: a new client per server request; a singleton in the browser (official pattern for the App Router).
- Defaults (`shared/constants/queryDefaults.ts`): `staleTime` 30 s (so hydrated data is not refetched immediately), no retry on 4xx, mutations never retried.
- Query keys per module in `<module>QueryKeys.ts` (`planQueryKeys.today()`); `queryOptions` next to them, shared by server and client.
- A mutation invalidates **every** key it changes, including other modules' (completing a stage invalidates plan, progress and gamification keys). The list is written in the mutation hook.
- Optimistic updates only where the KB wants instant feedback (save ⭐, toggles) and the rollback is obvious.
- Polling with `refetchInterval` for grading status until the attempt is graded (S17 may switch to SSE with a decision row).
- Server Actions are **not** used for API calls: all data goes through the API (one path for web and admin, testable, typed by contracts).

## 4. Forms

react-hook-form + `zodResolver` with the **contract schema** when the form maps to an API body; a module `schemas/` file only for UI-only forms. Submit → mutation → field errors from `request.invalid`.

## 5. Auth client

Better Auth React client (`lib/authClient.ts`) for sign-up, sign-in, OTP, TOTP, reset and sign-out. Everything else is our API through the HTTP clients. `useMe()` (profile module) is the single source of "who am I" and journey state (`onboardingCompleted`, `placementCompleted`, `uiLanguage`, role).

## 6. State: what lives where

| State | Where | Example |
| --- | --- | --- |
| Server data | React Query | plan, profile, worlds, attempts |
| URL | nuqs | study filters, glossary search, tabs, admin pagination |
| Form | react-hook-form | sign-up, settings |
| Form whose questions come from the API | local state + the check of `packages/contracts` | onboarding step |
| Local UI | `useState` in the component | dialog open, selected chip |
| Shared client flow | Zustand store in the module's `stores/` | `playerStore` (current exercise, timers, local answer buffer), `recorderStore`, `celebrationStore` (queue of celebrations) |

A store never holds a copy of server data. A new store needs a line in the spec that justifies it and a row in this table. Nothing sensitive in `localStorage`; small UX counters (install prompt sessions) are allowed.
