# Project Overview

`@inertia-vuetify/modal` is the Vue 3/Vuetify 4 frontend for the
`inertiaui/modal` Laravel package. It is a presentation layer over the
published `@inertiaui/modal-vue` 4 (its headless entry): the runtime (stack, Inertia integration,
history, local modals, deferred props, prefetching) is imported and
re-exported, and this package renders modals, slideovers, and bottom sheets
with Vuetify. Its own additions are the Vuetify alert dialog behind
`confirm()`/`alert()`, the loading panel, `ModalBtn`, `dialogProps`/`cardProps`, and scoped Vuetify
defaults. This repo also contains a Vite example app and a Laravel/Inertia
demo app for integration testing and manual verification.

## Repository Structure

- `.agents/` - Repo-owned agent skills and workflow documentation.
- `.claude/skills` - Symlink to `.agents/skills` so Claude Code loads them.
- `.github/` - CI (`ci.yml`) and Release Please publishing workflows.
- `demo-app/` - Laravel 13 + Inertia 3 + Vue/Vuetify demo application with
  Playwright end-to-end tests in `tests/e2e/`.
- `docs/` - User-facing package documentation, adapted from InertiaUI Modal's
  docs.
- `example/` - Static demo site, deployed to Cloudflare Pages: an Inertia app
  whose backend `example/server.ts` fakes in the browser.
- `src/` - Published TypeScript package source and public exports.
- `tests/unit/` - Vitest tests that run in Node (`getMaxWidth`, SSR render).
- `tests/browser/` - Vitest browser-mode tests that run in headless Chromium.
- `bun.lock` - Root Bun lockfile for the package workspace.
- `package.json` - Package metadata, npm exports, peer deps, and build scripts.
- `release-please-config.json` / `.release-please-manifest.json` - Release
  Please manifest config for changelog/versioning.
- `vite.config.ts` - Root Vite library build and Vitest projects.

## Build & Development Commands

Root package install (plus the browser used by the browser tests):

```sh
bun install
bunx playwright install chromium-headless-shell
```

Root package development server for `example/`:

```sh
bun run dev
```

Root package checks:

```sh
bun run lint          # oxlint
bun run format:check  # oxfmt; `bun run format` writes
bun run typecheck     # vue-tsc
bun run test          # Vitest unit + browser projects
bun run test tests/browser/ModalBtn.test.ts  # one test file
```

Root package build (library bundle, then `vue-tsc` declarations into `dist/`):

```sh
bun run build
```

Example app build:

```sh
bun run build:example
```

Demo app setup:

```sh
cd demo-app
composer run setup
```

Demo app dev stack:

```sh
cd demo-app
composer run dev
```

Demo app SSR dev stack:

```sh
cd demo-app
composer run dev:ssr
```

Demo app frontend build:

```sh
cd demo-app
npm run build
npm run build:ssr
```

Demo app lint/format:

```sh
cd demo-app
npm run lint
npm run format:check
npm run format
```

Demo ESLint configuration regression tests:

```sh
cd demo-app
npm run lint:test
```

Demo type check (type-checks the package source through `tsconfig` `paths`):

```sh
cd demo-app
npm run typecheck
```

Demo app Pest/PHPUnit tests:

```sh
cd demo-app
composer run test
```

Demo app end-to-end tests (Playwright starts `php artisan serve` unless
`E2E_BASE_URL` points at a running app; `E2E_SSR=1` enables the SSR check):

```sh
cd demo-app
npm run build
npm run test:e2e
```

## Code Style & Conventions

- Write package source in TypeScript: `src/*.ts` modules and
  `<script setup lang="ts">` SFCs. `vue-tsc` generates the published
  declarations from them; do not hand-write `.d.ts` files.
- Use ESM syntax and preserve `"type": "module"` in root `package.json`.
- Treat `src/index.ts` as the public API; new public helpers/components need an
  explicit export there. Types come from `@inertiaui/modal-vue/headless`.
- Import Vuetify components explicitly (`vuetify/components/VDialog`) and use
  PascalCase tags in package SFCs. The built `dist` cannot rely on global
  registration or `vite-plugin-vuetify` auto-imports in consumer apps.
- Prefer Vue `<script setup>` and Composition API primitives already in use.
- Root formatting and linting use oxfmt (`.oxfmtrc.json`: 4 spaces, no
  semicolons, single quotes) and oxlint (`.oxlintrc.json`). YAML and
  `package.json` keep their 2-space formatting and are excluded from oxfmt.
- oxfmt drops the `;` between statements of a multi-line inline template
  handler, which breaks the Vue template parser; call a script function
  instead.
- Vuetify 4 uses Material 3 typography classes (`text-headline-small`,
  `text-title-medium`, ...); the Vuetify 3 `text-h*`/`text-subtitle-*` classes
  no longer exist.
- Use PascalCase for Vue component filenames and camelCase for TS identifiers.
- Preserve consumer-facing `im-` CSS classes as public customization hooks.
- Demo TypeScript is strict in `demo-app/tsconfig.json`. Demo ESLint uses Vue
  essential, TypeScript ESLint recommended, the Vue parser, and Prettier
  (`demo-app/.prettierrc`); `npm run lint:test` checks those rules.
- Commit messages should use Conventional Commits (`feat:`, `fix:`, `docs:`,
  `refactor:`, `test:`, `chore:`); Release Please maps these to changelog
  sections.

## Architecture Notes

```mermaid
flowchart TD
    Laravel[inertiaui/modal Laravel package]
    Consumer[Consumer Inertia/Vue App]
    PublicAPI[src/index.ts public API]
    Upstream["@inertiaui/modal-vue/headless (engine, HeadlessModal, ModalRoot, ModalLink, confirm/alert)"]
    Modal[Modal.vue]
    ModalContent[ModalContent.vue]
    Dialogs[AlertDialog.vue / ModalLoading.vue]
    Config[config.ts]
    Vuetify[Vuetify v-dialog/v-card/v-btn]

    Consumer --> PublicAPI
    PublicAPI --> Upstream
    PublicAPI --> Modal
    Upstream <-->|HTTP + _inertiaui_modal| Laravel
    Upstream -->|renders page components| Modal
    Modal --> Upstream
    Modal --> ModalContent
    ModalContent --> Vuetify
    Dialogs --> Modal
    Config --> Upstream
    Config --> Dialogs
```

`src/index.ts` re-exports the headless entry `@inertiaui/modal-vue/headless`:
`HeadlessModal`, `ModalRoot`, `withModal`, `ModalLink`, `Deferred`,
`WhenVisible`, `InfiniteScroll`, `visitModal`, `prefetch`,
`flushPrefetchedModals`, `confirm`, `alert`, `useModal`, `useModalStack`,
`getConfig`, and all types. The styled exports of upstream's main entry
(`Modal` and the `Modal*` parts) are ours under the same names. The engine is
a module singleton that both upstream entries share.

`Modal.vue` wraps upstream's `HeadlessModal`, which renders no DOM. It
declares only `title`, `description`, `dialogProps`, and `cardProps`; option
props and listeners reach `HeadlessModal` through attrs, so upstream owns the
option list (`index.ts` types them for consumers). It forwards the slot props
to the `default`, `header`, and `footer` slots and exposes a proxy to
`HeadlessModal`'s ref.

`ModalContent.vue` renders one `VDialog` + `VCard` for every variant, keyed by
modal. The dialog's model is controlled by `context.isOpen`: Escape and
outside clicks arrive as `update:modelValue(false)` and go through `dismiss`,
which applies `closeExplicitly`/`closeOnEscape`/`closeOnClickOutside`, calls
`close(reason)`, and bounces the dialog (`animateClick`) with a
`close-prevented` event when the close is refused. `after-enter` calls
`context.afterEnter()` and `after-leave` calls `context.afterLeave()`; the
engine removes a modal from the stack only after `afterLeave()`. Layout
(position, slideover edge with RTL flip, `maxWidth`, fullscreen, sheet),
stack styles, swipe, portal, focus, and ARIA are derived from the resolved
config. Slideovers and sheets slide with `transitions.ts`; centered modals use
Vuetify's dialog transition from the opening element.

Two engine behaviors need care there. An `instant` modal renders twice,
because upstream swaps the loading component for the page: the second dialog
finds the modal in the module-level `openers` map, skips its entrance, and
pins the scrim. A modal the engine inserts beneath open ones stays inactive
(`ready`) until nothing shown is open above it, because Vuetify puts the
dialog it activates last on top.

`ModalParts.ts` builds `ModalHeader`, `ModalTitle`, `ModalDescription`, and
`ModalFooter` on `VCardItem`, `VCardTitle`, `VCardSubtitle`, and
`VCardActions`; title and description register themselves so the dialog gets
`aria-labelledby`/`aria-describedby`. The headless entry has no dialog for
`confirm()`/`alert()` and no loading panel, so `config.ts` sets
`AlertDialog.vue` and `ModalLoading.vue` as the `alertDialog` and `loading`
config defaults on import, and wraps `putConfig`/`resetConfig` to keep them after an
object-form `putConfig` or a reset. `maxWidth.ts` maps width tokens to pixels;
unknown tokens fall back to the given default.

The root library build outputs one ESM bundle to `dist/` with no CSS and keeps
Vue, Vuetify, `@inertiajs/*`, and `@inertiaui/*` external; `vue-tsc` then
writes declarations to `dist/`, which serve both `.` and `./src` exports. The
demo app aliases `@inertia-vuetify/modal` to `../src/index.ts` (and
`tsconfig` `paths` to the same file), dedupes Vue/Vuetify/Inertia and
`@inertiaui/modal-vue` to its own `node_modules`, and must declare the
package's runtime dependencies itself.

## Testing Strategy

- Minimum verification for package source/export changes: `bun run lint`,
  `bun run typecheck`, `bun run test`, and `bun run build`.
- `tests/browser/` mounts upstream's `ModalRoot` around Inertia's `App` in
  headless Chromium with real Vuetify dialogs, transitions
  (`stubs: { transition: false }`), keyboard, and pointer events.
  `helpers.ts` fakes the server through Inertia's `http.setClient`, so routed
  modals are tested beside local ones. Extend it for lifecycle or layout
  changes. These tests pin the `HeadlessModal` lifecycle the renderer depends
  on; engine behavior itself is upstream's to test.
- Check that a new test fails when the behavior it covers is removed.
- The engine keeps state across mounts and has no public reset (for example
  the previous page). `reset()` cancels visits, closes all modals, restores
  the URL and config; a direct-visit test must use a base URL that differs
  from the page rendered before it.
- Vuetify's click-outside needs real pointer events: use `userEvent.click` on
  the scrim, not `element.click()`.
- Vuetify hands Escape to the dialog beneath one task after the top one
  closes. Before a second Escape in a test, wait for the first dialog to be
  gone.
- A single test run with `-t` skips the `reset()` of earlier tests, so the
  viewport is phone-sized; run the file.
- Vitest 5 clears mock calls before each test (`clearMocks: true`): assert
  calls in the test that made them, not in a `beforeAll`.
- Browser tests run in a phone-sized viewport unless they set one; the shared
  `reset()` helper sets 1280×800.
- In wait conditions, assert `toBeTruthy()` on optional chains: an `undefined`
  element passes `not.toBeNull()` and makes the wait return immediately.
- The DOM is not proof of cleanup: Vuetify removes a closed dialog's overlay
  even when `afterLeave` never ran. Check that `useModalStack().stack` empties.
- For integration-facing changes, also run `bun run build:example`, the demo
  type check and builds, and `npm run test:e2e` in `demo-app`. The e2e suite
  covers routed modals, validation errors, closing from the server, guards,
  `confirm()`, navigate mode with Back and Forward (nested too), stacks,
  results, deferred props, reloads, instant modals, prefetching, direct modal
  URLs, fullscreen and sheets on phones, and SSR (with `E2E_SSR=1`).
- Demo Laravel tests run through `composer run test`; they cover the demo's
  modal routes with `assertModal`, not package behavior.
- For visual changes, check modal, slideover, sheet, stacked styles, alert
  dialog, and loading panel in light and dark themes, on desktop and phone.
  `example/` covers local and routed modals without a backend; use
  `demo-app/` to check behavior against the real Laravel package and SSR.
- For packaging changes, test both published root exports and the demo alias to
  `src/index.ts`.

## Security & Compliance

- Do not commit real `.env` files or secrets. `demo-app/.env.example` is the
  committed template.
- Keep Vue, Vuetify, `@inertiajs/*`, and `@inertiaui/modal-vue` external in
  the root Vite build: a second copy of the engine has its own modal stack.
- The package is MIT. Parts are derived from InertiaUI Modal (MIT), so
  `LICENSE` carries both notices.
- Release Please owns release versioning and changelog updates unless the user
  explicitly requests a release task. Every changelog type in
  `release-please-config.json` (including `docs:` and `chore:`) opens or updates
  a release PR, and merging it publishes to npm. CI on that PR waits as
  "action_required" until someone approves the run; unapproved runs end as
  zero-job "failure" when the PR closes, which is not a test failure.
- npm trusted publishing is bound to the `inertia-vuetify/modal` repository and
  `.github/workflows/release-please.yml`; renaming the workflow file or changing
  `repository.url` in `package.json` breaks publishing.
- If blocked by a bug/gap in a dependency owned by `gigerit`, do not patch or
  work around it in this consuming project. Stop and report package, version,
  expected/actual behavior, repro path, and suggested upstream fix.

> TODO: No dependency scanning, SAST, or license scanning config is present in
> this checkout.

## Agent Guardrails

- Treat the worktree as shared. Do not alter, stage, commit, move, delete, or
  reformat unrelated changes.
- Do not remove or rename public exports, props, slots, events, exposed methods,
  or `im-` CSS classes without an explicit breaking-change decision.
- Import the runtime from `@inertiaui/modal-vue/headless`, never from the main
  entry: that pulls upstream's styled dialog and `tailwind-merge` into
  consumer bundles. Do not copy upstream source
  into `src/` or reach into its unpublished internals. When the renderer needs
  something upstream does not export, build it with Vuetify primitives or
  report the gap. `UPSTREAM.md` lists the divergences, unsupported options,
  and open upstream issues; follow new releases with the
  `sync-inertia-modal-upstream` skill.
- Always report a bug you find in an upstream package as an issue in its
  repository, without asking first. Reproduce it with the upstream package
  alone on its latest release, search open and closed issues, follow the issue
  template, and link the issue in `UPSTREAM.md`. Vuetify takes issues only
  through its web form (https://issues.vuetifyjs.com): fill it in the user's
  browser with a playground link. The user only signs in to GitHub when needed.
- Keep the public API compatible with `@inertiaui/modal-vue` (export names,
  props, slot props, events, exposed methods). Upstream owns options and
  defaults: do not redeclare option props on `Modal` or add config defaults
  beyond `alertDialog` and `loading`.
- `example/server.ts` imitates the Laravel package's protocol (page prop
  `_inertiaui_modal`, the `_inertiaui_modal_close` flash, redirects to the
  base URL header). Check the package's PHP source before changing it.
- Never set `persistent` on the dialog: the engine decides closing, and
  `dismiss` in `ModalContent.vue` bounces a refused close itself. Browser back
  belongs to Inertia and the engine; Vuetify's `close-on-back` stays `false`.
- Every dialog must end with `context.afterLeave()`, also one that closes
  before it was shown, or its modal stays in the stack.
- A modal can close beneath open ones (`closeOnError`). It must not move the
  focus then: the `isOpen` watcher hands its return target to the modal opened
  from inside it.
- Leave `v-dialog` props the package does not need to force out of the
  bindings (e.g. `scrim` on the top modal), so `dialogProps` and
  `InertiaModal` Vuetify defaults can apply. Content defaults must nest under
  `InertiaModal.VDialog` because `v-dialog` re-roots its content defaults.
- Vuetify details the renderer relies on: the `Touch` directive captures its
  handlers at mount (keep them stable); changing the kind of a dialog's
  `transition` remounts its content (it is fixed at mount); an inline
  `transition` style breaks the enter and leave transitions (set it only
  between them).
- The package ships no CSS: Vite library builds do not inject it, and consumers
  could not import it. Express layout through `v-dialog` props, `content-props`
  styles, inline styles, and Vuetify utility classes. Vuetify dialog content is
  teleported, so any consumer CSS must use global selectors.
- `partClasses` are added to Vuetify parts; do not import `tailwind-merge` or
  upstream's Tailwind class defaults.
- Preserve stacked-modal behavior: only the top modal gets a scrim, covered
  modals are `aria-hidden` and ignore outside clicks (stacked dialogs render
  beside each other, so Vuetify treats a click in a child as outside its
  parent).
- Keep generated outputs such as `dist/`, `demo-app/vendor/`, `node_modules/`,
  and Laravel cache/storage artifacts out of manual edits unless the task
  explicitly targets them.

## Extensibility Hooks

- Public exports live in `src/index.ts`; types come from
  `@inertiaui/modal-vue/headless`.
- Apps set up with `createInertiaApp({ withApp(app, options) { app.use(vuetify); withModal(app, options) } })`,
  or wrap their root in `ModalRoot`.
- `getConfig` is upstream's; `putConfig` and `resetConfig` are the wrappers in
  `src/config.ts`.
- `ModalLink` renders any tag or component (`as`, with every slot);
  `ModalBtn` is the Vuetify button variant with a loading state.
- `Modal` accepts upstream's `ModalProps` plus `title`, `description`,
  `dialogProps`, and `cardProps`, and the `default`, `header`, and `footer`
  slots.
- `createVuetify({ defaults: { InertiaModal: { VDialog: { ... } } } })` styles
  all modals without affecting other dialogs.
- `getMaxWidth()` is the width helper in `src/maxWidth.ts`.
- Demo app Vite aliases can be adjusted in `demo-app/vite.config.ts` when
  testing source versus built package behavior; keep `tsconfig.json` `paths`
  in sync.
- Environment variables follow Laravel/Vite conventions in `demo-app/.env*`,
  including `VITE_APP_NAME`.

## Further Reading

- [README.md](README.md)
- [UPSTREAM.md](UPSTREAM.md)
- [CHANGELOG.md](CHANGELOG.md)
- [docs/introduction.md](docs/introduction.md)
- [docs/upgrade-guide.md](docs/upgrade-guide.md)
- [docs/installation.md](docs/installation.md)
- [docs/basic-usage.md](docs/basic-usage.md)
- [docs/configuration.md](docs/configuration.md)
- [docs/close-modal.md](docs/close-modal.md)
- [docs/styling.md](docs/styling.md)
- [docs/modal-props.md](docs/modal-props.md)
- [docs/nested-stacked-modals.md](docs/nested-stacked-modals.md)
- [docs/headless-mode.md](docs/headless-mode.md)
- [example/README.md](example/README.md)
