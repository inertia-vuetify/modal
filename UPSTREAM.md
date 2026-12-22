# Upstream Tracker

This package is a Vuetify presentation layer over the headless entry of the
published `@inertiaui/modal-vue` (`@inertiaui/modal-vue/headless`) from
`inertiaui/modal`. The runtime (stack, requests,
history, reloads, closing) is imported, not ported: engine fixes reach users
through the dependency range. A sync with the `sync-inertia-modal-upstream`
skill (`.agents/skills/`) checks what a new upstream version means for the
renderer in `src/`.

## Source

- Repository: https://github.com/inertiaui/modal.git
- Branch: 4.x
- Dependency range: `@inertiaui/modal-vue ^4.3.0`
- Reviewed commit: `039d6ddffaa9fab1e6d5b5c52cec41848dda0901`
- Reviewed commit title: `4.3.0`
- Reviewed at: `2026-12-22`
- Matches release: `inertiaui/modal` and `@inertiaui/modal-vue` 4.3.0

## Divergences

Everything here is presentation. `src/` replaces upstream's styled `Modal`,
`ModalDialog.vue`, `AlertDialog`, `ModalLoading`, `ModalParts`, and
`CloseButton.vue`; all other exports are upstream's own.

- One `VDialog` + `VCard` renders every variant. Vuetify's focus trap, scroll
  blocking, scrim, and overlay stack replace upstream's `dialog.ts`,
  `backdrop.ts`, and `sheet.ts`.
- `fullscreenBelow` and `sheetBelow` use Vuetify's display thresholds (so
  `createVuetify({ display })` applies), not Tailwind's widths. `2xl` maps to
  `xxl`.
- `maxWidth` tokens are pixel widths from `maxWidth.ts`, plus `full`.
- Stack styles are inline styles by depth, without upstream's panel measuring
  (`stackLayout.ts`): a small modal behind a larger one does not peek out.
- `swipeToClose` closes after a 64 px swipe toward the panel's edge; the panel
  does not follow the finger. It ignores the same touches as upstream, plus
  Vuetify's sliders, color picker canvas, clock, and windows.
- A modal the engine inserts beneath open ones (its base URL is a modal) stays
  hidden until nothing shown is open above it; upstream shows it at once.
- `partClasses` are added to the Vuetify parts; there is no class replacement
  and no `tailwind-merge` on our side.
- `closeLabel` falls back to Vuetify's `$vuetify.close` translation while the
  config holds upstream's default `'Close'`.
- `AlertDialog.vue` and `ModalLoading.vue` are the Vuetify dialog of
  `confirm()`/`alert()` and the loading panel of instant modals. The headless
  entry has neither, so `config.ts` sets them as the `alertDialog` and
  `loading` config defaults, and its `putConfig`/`resetConfig` wrappers keep
  them after an object-form `putConfig` or a reset.
- The dialog of `confirm()`/`alert()` ignores a global `reloadOnClose`. Upstream's
  dialog does not override it, so answering one there reloads what is beneath
  (seen in 4.3.0, [#347](https://github.com/inertiaui/modal/issues/347)).
- Local additions: `dialogProps` and `cardProps` on `Modal`, `ModalBtn`,
  `InertiaModal` Vuetify defaults, the `getMaxWidth` export.

Not supported:

- `useNativeDialog`: Vuetify has no native `<dialog>` mode.
- `persistent` through `dialogProps`: closing is decided in `ModalContent`.
- `useModal().portalContainer` stays `null`: Vuetify menus and selects
  teleport on their own.

## Last Review

- Range: 4.1.0 to 4.3.0.
- Adopted from 4.2.0 and 4.3.0, all in the engine: `reloadOnClose`,
  `useModalStack().reloadAll()`, `closeOnError`, the poll `background` option,
  and the `location` event of modal requests. Documented in `docs/`.
- `closeOnError` closes a modal beneath open ones, which the renderer did not
  expect: the focus stays in the modal above, and the closed one hands on where
  it goes afterwards, like upstream's `focusAfterLeave`.
- Documented from Inertia 3.12: the `failed` slot props of `InfiniteScroll`. The
  peer range stays at 3.11, like upstream's Vue package.
- Local note removed: `setLayoutProps` with `withModal` (#305) only failed with
  the React adapter; upstream tests it with Vue's `ModalRoot`.
- Skipped: the React package, the Rust and Go backends, upstream's docs site and
  CI. No presentation file changed in this range.

## Verification

- [x] Commands in the skill's `references/upgrade-checklist.md`, including the
  SSR e2e check through lerd's `ssr` worker
- [x] Visual pass of `example/`, light and dark, desktop and phone
- [ ] Visual pass of `demo-app/`: last done for 4.1.0; its e2e suite passes

## Residual Risk

- The example app's gzipped JS is 184.3 kB with Vuetify 4.4, against 178.5 kB
  with 4.1.0 and Vuetify 4.3, and 165.7 kB with 3.x.
- Importing anything from the main entry `@inertiaui/modal-vue` brings the
  styled components back into the bundle; both entries share one stack.
- A `keepMounted` modal keeps the kind of transition of its first opening:
  reopened as a slideover after a centered modal, it gets the slideover
  layout but does not slide in from its edge (changing the kind would remount
  the kept content).
- When `closeOnError` closes the lowest of several modals, the page beneath can
  scroll until the others close: Vuetify gives the scroll lock to the first
  dialog only. Plain `v-dialog`s do the same (a Vuetify bug, seen in 4.4.1,
  [#23533](https://github.com/vuetifyjs/vuetify/issues/23533)).
- When a modal closes along with the modals on top of it, a `finalFocus` of one
  of those is ignored, and the focus returns to the opener of the lowest one.
  Upstream hands the target down.
- Instant modals: upstream swaps the loading component for the page, which
  remounts our dialog. The second dialog skips its entrance and pins the
  scrim, but Vuetify re-applies its scroll lock one task later, so the page
  scrollbar can show for one frame behind the scrim.
- The renderer depends on `HeadlessModal`'s `afterEnter`/`afterLeave`
  contract; the browser tests pin it. Patch releases arrive through the caret
  range without a release here.
