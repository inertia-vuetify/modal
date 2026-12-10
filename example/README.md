# Example App

The package's demo site: an Inertia app with routed and local modals that runs
without a Laravel backend. `main.ts` sets the app up with `withApp`, installing
Vuetify and then `withModal`. `server.ts` is the HTTP client Inertia talks to: it
answers the requests in the browser the way Laravel and `inertiaui/modal` 4
would, so the build is fully static. It imports the package from `../src`.

```bash
bun install
bun run dev            # http://localhost:3000
bun run build:example  # example/dist
```

## What it shows

- `pages/Home.vue`: the user list, with `ModalBtn`, a `ModalLink` rendered as a
  `v-list-item` that opens with `navigate`, a `confirm()` followed by an
  `alert()` under Dialogs, a local modal, and buttons that open `pages/Preview.vue` with each
  variant (positions, widths, fullscreen, bottom sheet, slideovers on four
  sides), behavior (close options, navigate, prefetch, instant), and stack
  style.
- `pages/UserForm.vue`: a form with a guard for unsaved changes. Saving
  redirects back with the close instruction, like `back()->closeModal()`;
  validation errors redirect back and stay in the modal. Its role field opens
  `pages/PickRole.vue` on top, which hands the chosen role back with
  `resolve()`.
- `pages/Stats.vue`: a deferred prop and `reload()` from the footer.
- `pages/Terms.vue`: long content with `scroll="inside"`.
- `components/ContactForm.vue`: the content of the local modal, which calls
  `useModal()`.

Routes and their data live in `server.ts`, page components in `pages/`. Every
modal route has `/` as its base URL. Data is kept in memory and resets on
reload.

## Deployment

Cloudflare Pages builds the site on every push to `master` and serves it at
https://modal-ary.pages.dev:

- Build command: `bun install --frozen-lockfile && bun run build:example`
- Build output directory: `example/dist`
- Environment variable: `SKIP_DEPENDENCY_INSTALL=1`, because the build
  command installs

The build has no `404.html`, so Pages serves `index.html` for every path and
modal URLs like `/users/1/edit` load directly.

Use `demo-app/` to test against the real Laravel package and SSR.
