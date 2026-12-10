# Mirror Map

What each upstream file means for this package. Paths on the left are relative
to the `inertiaui/modal` repository.

## Imported, nothing local

| Upstream | Role |
| --- | --- |
| `php/**` | Laravel package: `Inertia::modal`, `closeModal()`, `assertModal` |
| `common/engine.ts`, `stack.ts`, `request.ts`, `inertia.ts`, `cache.ts`, `setup.ts`, `helpers.ts` | the engine inside `@inertiaui/modal-vue` |
| `vue/src/headless.ts` (the entry we import), `root.ts`, `HeadlessModal.ts`, `ModalLink.ts`, `Deferred.ts`, `WhenVisible.ts`, `InfiniteScroll.ts`, `context.ts`, `props.ts` | re-exported from `src/index.ts` |

## Contract the renderer follows

| Upstream | Local |
| --- | --- |
| `common/types.ts` (`ModalProps`, `ModalTypeConfig`, events) | read in `src/ModalContent.vue` through `context.config` |
| `common/config.ts` (defaults, `alertDialog`, `confirm`, `loading`, `skeleton`) | `src/config.ts` sets the `alertDialog` and `loading` defaults |
| `vue/src/context.ts` (`ModalContext`, slot props, `afterEnter`/`afterLeave`) | `src/Modal.vue`, `src/ModalContent.vue` |
| `vue/src/headless.ts`, `vue/src/inertiauiModal.ts` (export lists; a new styled export needs a Vuetify counterpart) | `src/index.ts` |

## Presentation (behavior only)

| Upstream | Local |
| --- | --- |
| `vue/src/Modal.ts` | `src/Modal.vue` |
| `vue/src/ModalDialog.vue`, `backdrop.ts`, `common/dialog.ts`, `sheet.ts`, `swipe.ts`, `stackLayout.ts`, `motion.ts` | `src/ModalContent.vue`, `src/transitions.ts` |
| `common/classes.ts`, `vue/src/styles.ts` | `im-` classes in `src/ModalContent.vue`; widths in `src/maxWidth.ts` |
| `vue/src/ModalParts.ts` | `src/ModalParts.ts` |
| `vue/src/CloseButton.vue` | `src/CloseButton.vue` |
| `vue/src/AlertDialog.ts` | `src/AlertDialog.vue` (set as the `alertDialog` config in `src/config.ts`) |
| `vue/src/ModalLoading.ts` | `src/ModalLoading.vue` |

`src/ModalBtn.vue` has no upstream counterpart.

## Follow-Up For Common Upstream Changes

- Option or config key: its Vuetify rendering in `src/ModalContent.vue`, a
  browser test, `docs/configuration.md`, the README options table. An option
  Vuetify cannot express goes under "Not supported" in `UPSTREAM.md` and
  `docs/introduction.md`.
- Slot prop, event, or exposed method of `HeadlessModal`: `src/Modal.vue`
  forwards slot props and proxies the ref, so only docs change unless the
  renderer must act on it.
- `ModalLink` prop or event: nothing; `ModalBtn` forwards attrs. Docs only.
- Export: `src/index.ts` and the README API section. A styled upstream export
  needs a Vuetify version here instead of a re-export.
- Option of `confirm()`/`alert()` that reaches the dialog (`AlertDialogProps`):
  `src/AlertDialog.vue`.
- Dependency range: root and demo `package.json`, demo `resolve.dedupe`.

## Integration Touchpoints

- `tests/browser/*.test.ts` - lifecycle, layout, routed modals through a fake
  `http` client (`tests/browser/helpers.ts`).
- `tests/unit/ssr.test.ts` - server render with `withModal`.
- `demo-app/routes/web.php`, `demo-app/resources/js/pages/**` - routed modals.
- `demo-app/tests/e2e/modals.spec.ts` - flows against the Laravel package.
- `demo-app/tests/Feature/ModalRoutesTest.php` - demo routes.
- `demo-app/resources/js/app.ts`, `ssr.ts` - app and SSR setup.
- `example/server.ts` - the static demo's in-browser copy of the Laravel
  package's protocol; update it when `php/` changes responses, redirects, or
  flash keys.
