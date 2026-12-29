# Upgrade Checklist

Gap checks, metadata checks, and verification for a sync. File locations are
in `adapter-mirror-map.md`.

## Gap Checks

- Did `ModalProps`, `ModalTypeConfig`, or a config default change?
- Did `HeadlessModal` slot props, exposed methods, events, or the
  `afterEnter`/`afterLeave` contract change?
- Did `ModalDialog.vue` change close reasons, focus, ARIA, swipe, sheet, or
  stack behavior users would expect here too?
- Did `ModalRoot` change how `loading` and `skeleton` are resolved?
- Did `confirm()`/`alert()` gain options or config texts?
- Did the export list of the headless entry (`vue/src/headless.ts`) or of the
  main entry (`vue/src/inertiauiModal.ts`, for new styled exports) change?
- Did the Laravel package change responses, redirects, or flash keys that
  `example/server.ts` imitates?
- Did upstream close a gap listed in `UPSTREAM.md`?
- Did `vue/package.json` change Inertia or Vue ranges?

## Metadata Checks

- `@inertiaui/modal-vue` is a dependency; `vite.config.ts` keeps it, `vue`,
  `vuetify`, and `@inertiajs/*` external.
- Demo `resolve.dedupe` covers the same packages, and lockfiles hold one copy
  of each: the engine's stack is a module singleton.
- `dist/` contains no upstream code and imports only
  `@inertiaui/modal-vue/headless`.
- `src/index.ts` exports every upstream export name.

## Verification Commands

```sh
bun run lint
bun run format:check
bun run typecheck
bun run test
bun run build
bun run build:example
npm pack --dry-run --json
git diff --check
cd demo-app
npm run lint:test
npm run format:check
npm run typecheck
npm run build
npm run build:ssr
composer run test
npm run test:e2e
```

Without lerd, `npm run test:e2e` starts `php artisan serve` itself. With lerd,
run it as `E2E_BASE_URL=http://modal-demo.test npm run test:e2e`; start the
site's `ssr` worker and add `E2E_SSR=1` for the SSR check.

That site serves the main checkout. To test a worktree under lerd, run
`php artisan serve --host=0.0.0.0` and `php artisan inertia:start-ssr` in a
throwaway container of lerd's PHP image with the worktree mounted, node on the
`PATH`, and port 8000 published, and point `E2E_BASE_URL` at it: lerd's `php`
runs in a container that publishes no port, so Playwright's own server times out.

## Manual Smoke

When behavior changed, check in the demo app and `example/`, light and dark,
desktop and phone:

- open and close through the close button, Escape, and the backdrop
- `closeExplicitly`, a guard, and a before-close veto (bounce)
- navigate mode with Back and Forward, nested
- slideovers on four sides, the sheet, fullscreen
- stacked modals in each stack style
- `confirm()` and `alert()`
- an instant modal: no flicker when the page replaces the loading panel
- a save that closes from the server; validation errors stay in the modal
- deferred props, reload, and prefetching
- a direct modal URL, with and without SSR

## Release Notes

- Package semver is independent of upstream; Release Please owns versions and
  the changelog.
- Consumer-visible behavior changes from a port need a Conventional Commit
  type that reaches the changelog (`feat`, `fix`, or `!`).
