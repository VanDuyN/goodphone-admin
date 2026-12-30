# Architecture

## Folders

| Folder           | Holds                                                      | May not import                           |
| ---------------- | ---------------------------------------------------------- | ---------------------------------------- |
| `src/app`        | Routes, the shell, the admin guard, the query client       |                                          |
| `src/features`   | One folder per screen area                                 | `app`, `axios`, `api/client`             |
| `src/api`        | Every request, its types and its query keys                | `app`, `features`, `components`          |
| `src/components` | Parts used by several screens; `ui/` holds shadcn/ui parts | `app`, `features`, `axios`, `api/client` |
| `src/stores`     | The session                                                | as `components`                          |
| `src/lib`        | Money, dates, phone numbers, filters in the address        | as `components`                          |
| `src/i18n`       | All text, `vi.ts` and `en.ts`                              |                                          |

ESLint enforces the last column.

## Where state lives

- **Server data**: TanStack Query only. A change invalidates the lists it touches.
- **Filters and page number**: the address, so Back, reload and a copied link all work.
- **Forms**: react-hook-form, checked by zod with the limits in the backend's `docs/API.md`.
- **Session**: zustand, `src/stores/session.ts`.

## Signing in

The access token is kept in memory only. The refresh token and the user are in `localStorage`, so a
reload does not sign the admin out. A script injected into the page could read that token; the
backend answers with tokens in the body, not in an `HttpOnly` cookie, so the page has no safer place.
Changing that means changing the backend.

When a request fails with `TOKEN_EXPIRED`, `src/api/client.ts` renews the token and repeats it once.
A refresh token works only once, so renewals are shared: one at a time in a tab, and `navigator.locks`
makes tabs take turns.

`RequireAdmin` asks `GET /me` before showing anything, because the stored role may be old. The guard
is for convenience; the backend checks the role on every request.

## Errors

The backend answers `{ error: { code, message, details } }`. `src/api` turns it into an `ApiError`,
and the page shows its own text for the code, in the current language. A failed change shows a
notice, unless the form shows the error itself (`meta: { inline: true }`).

## Choices worth knowing

- **Stock**: saving sends `expectedStock`. If a sale changed the number meanwhile, the backend refuses
  with `STOCK_CHANGED`; the page loads the new number and keeps the rest of the form.
- **Only changed product fields are sent**, so two admins do not undo each other's edits.
- **Days are Vietnam days**, whatever the computer's time zone, as in the backend's reports.
- **Confirmation** is asked only for what cannot be undone, or needs a reason.
- **CSV** is fetched with the token and saved from memory; a plain link could not carry the token.
- **shadcn/ui parts are source files here**, not a package. Edit them freely.

## Tests

`tests/` renders the real routes and answers requests with msw. A request no test expects fails the
test. What this does not cover is whether the pretend answers match the backend: after an API
change, compare `src/api/types.ts` with the backend's `docs/API.md`.
