# Upstream Tracker

This package is a Vuetify presentation layer over the published
`@inertiaui/modal-vue` from `inertiaui/modal`. The runtime (stack, requests,
history, reloads, closing) is imported, not ported: engine fixes reach users
through the dependency range. A sync with the `sync-inertia-modal-upstream`
skill (`.agents/skills/`) checks what a new upstream version means for the
renderer in `src/`.

## Source

- Repository: https://github.com/inertiaui/modal.git
- Branch: 4.x
- Dependency range: `@inertiaui/modal-vue ^4.0.4`
- Reviewed commit: `5ba2fdc0e1287d2687e2005853be53d017762b44`
- Reviewed commit title: `4.0.4`
- Reviewed at: `2026-12-10`
- Matches release: `inertiaui/modal` and `@inertiaui/modal-vue` 4.0.4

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
  does not follow the finger.
- A modal the engine inserts beneath open ones (its base URL is a modal) stays
  hidden until nothing shown is open above it; upstream shows it at once.
- `partClasses` are added to the Vuetify parts; there is no class replacement
  and no `tailwind-merge` on our side.
- `closeLabel` falls back to Vuetify's `$vuetify.close` translation while the
  config holds upstream's default `'Close'`.
- `confirm()` and `alert()` are ours (`dialogs.ts`, `AlertDialog.vue`), opened
  with `visitModal`. `config.ts` sets them and `ModalLoading.vue` as the
  `confirm` and `loading` config defaults, and its `putConfig`/`resetConfig`
  wrappers keep them after an object-form `putConfig` or a reset.
- Local additions: `dialogProps` and `cardProps` on `Modal`, `ModalBtn`,
  `InertiaModal` Vuetify defaults, the `getMaxWidth` export.

Not supported:

- `useNativeDialog`: Vuetify has no native `<dialog>` mode.
- `ModalLink`'s `confirm` prop opens upstream's Tailwind dialog, because
  upstream calls its built-in dialog directly (inertiaui/modal#318).
- `persistent` through `dialogProps`: closing is decided in `ModalContent`.
- `ModalRoot`'s `loading` slot: upstream renders it inside its styled dialog.
  The `loading` prop and config take a component with our `Modal` at its root.
- `useModal().portalContainer` stays `null`: Vuetify menus and selects
  teleport on their own.

## Last Review

- Adopted: all of 4.0.4. The 3.x port of the runtime and its unit tests were
  deleted; every option of `ModalProps` except the ones above is mapped in
  `ModalContent.vue`.
- Skipped: the React package, Tailwind markup, upstream's docs site and CI.

## Verification

- [x] Commands in the skill's `references/upgrade-checklist.md`, including the
  SSR e2e check through lerd's `ssr` worker
- [x] Visual pass of `example/` and `demo-app/`, light and dark, desktop and
  phone

## Residual Risk

- The example app's gzipped JS grew by 33.4 kB (165.7 to 199.1 kB): upstream's
  single bundle carries its styled dialog and `tailwind-merge`. A headless
  entry is requested in inertiaui/modal#318.
- A modal request slower than 250 ms fails when the app disables Inertia's
  progress bar (inertiaui/modal#317). Workaround: `putConfig('progress',
  false)`.
- A `keepMounted` modal that is reopened with other visit options keeps the
  options of its first visit: `HeadlessModal`'s resolved config does not
  follow the new visit (seen in 4.0.4, not reported upstream).
- `setLayoutProps` does not reach layouts with `withModal`
  (inertiaui/modal#305, open).
- Instant modals: upstream swaps the loading component for the page, which
  remounts our dialog. The second dialog skips its entrance and pins the
  scrim, but Vuetify re-applies its scroll lock one task later, so the page
  scrollbar can show for one frame behind the scrim.
- The renderer depends on `HeadlessModal`'s `afterEnter`/`afterLeave`
  contract; the browser tests pin it. Patch releases arrive through the caret
  range without a release here.
