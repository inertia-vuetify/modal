# Upgrade Guide

This guide covers upgrading from `@inertia-vuetify/modal` 3.x to 4.0.

Version 3.x carried its own port of the `@inertiaui/modal-vue` 3 runtime. Version 4.0 renders with Vuetify on top of the published `@inertiaui/modal-vue` 4, which was rebuilt on Inertia.js 3.11. The vocabulary stays: `ModalLink`, `ModalBtn`, `Modal`, `HeadlessModal`, `visitModal`, `useModal`, `Inertia::modal`, `baseRoute`, and `baseUrl` work as before. Most changes are about the app setup, the slots and options of `Modal`, the defaults, and how modals behave on direct visits, in the browser history, and after form submissions.

#### High Impact Changes

- [Updating Dependencies](#updating-dependencies)
- [App Setup](#app-setup)
- [Closing Modals After Form Submissions](#closing-modals-after-form-submissions)
- [Title and Actions Slots](#title-and-actions-slots)
- [Before Close](#before-close)

#### Medium Impact Changes

- [Changed Defaults](#changed-defaults)
- [Panel and Padding Classes](#panel-and-padding-classes)
- [Fullscreen](#fullscreen)
- [Bottom Slideovers](#bottom-slideovers)
- [CSS Classes](#css-classes)
- [Redirecting Back From a Modal](#redirecting-back-from-a-modal)
- [Direct Visits to Modal URLs](#direct-visits-to-modal-urls)
- [The `useModal` Function](#the-usemodal-function)
- [The `useModalStack` Function](#the-usemodalstack-function)

#### Low Impact Changes

- [Removed Exports](#removed-exports)
- [The `appElement` Option](#the-appelement-option)
- [The `persistent` Dialog Prop](#the-persistent-dialog-prop)
- [The Progress Bar](#the-progress-bar)
- [Non-Modal Responses](#non-modal-responses)
- [The `close` Event and Reload Callbacks](#the-close-event-and-reload-callbacks)
- [The `Modal` Class](#the-modal-class)
- [Dusk Macros](#dusk-macros)
- [Headless Mode](#headless-mode)
- [The `getMaxWidth` Function](#the-getmaxwidth-function)
- [Known Limits](#known-limits)

## Updating Dependencies

**Likelihood Of Impact: High**

Version 4.0 has new minimum requirements:

| Dependency | 3.x | 4.0 |
| --- | --- | --- |
| `inertiaui/modal` | 3.x | 4.x |
| PHP | 8.2+ | 8.3+ |
| Laravel | 12+ | 12 or 13 |
| Inertia Laravel | 3.0+ | 3.8+ |
| `@inertiajs/vue3` | 3.0+ | 3.11+ |
| Vue | 3.5+ | 3.5+ |
| Vuetify | 4.2+ | 4.2+ |

Update the Composer package and the npm package:

```bash
composer require inertiaui/modal:^4.0.0
npm install @inertia-vuetify/modal@^4.0.0 @inertiajs/vue3@^3.11.0
```

The package installs `@inertiaui/modal-vue` as its own dependency. Keep importing everything from `@inertia-vuetify/modal`.

## App Setup

**Likelihood Of Impact: High**

The package hooks into your app through the `withApp` option of `createInertiaApp`, with the `withModal` function. The `renderApp`, `withInertiaModal`, and `initFromPageProps` exports are gone. Inertia accepts either `setup` or `withApp`, so replace your `setup` function:

```js
import { renderApp } from '@inertia-vuetify/modal' // [!code --]
import { withModal } from '@inertia-vuetify/modal' // [!code ++]

createInertiaApp({
    setup({ el, App, props, plugin }) { // [!code --]
        createApp({ render: renderApp(App, props) }) // [!code --]
            .use(plugin) // [!code --]
            .use(createVuetify()) // [!code --]
            .mount(el) // [!code --]
    }, // [!code --]
    withApp(app, options) { // [!code ++]
        app.use(createVuetify()) // [!code ++]
        withModal(app, options) // [!code ++]
    }, // [!code ++]
})
```

The `withApp` option also runs during server-side rendering, so the same change applies to your `ssr.js` file, as described in [Server-Side Rendering](/installation#server-side-rendering). To keep the `setup` function, wrap the app in `ModalRoot` instead, as described in [Custom App Mounting](/custom-app-mounting).

## Closing Modals After Form Submissions

**Likelihood Of Impact: High**

In 3.x, a form in a modal that redirected back to the page beneath the modals closed every modal. In 4.0, a visit that lands back on that page keeps the modals open, so a redirect with validation errors shows the errors in the modal. A visit to any other page still closes the modals.

To close the modal after a successful submission, add `closeModal` to the redirect:

```php
return back(); // [!code --]
return back()->closeModal(); // [!code ++]
```

The `closeModal` method closes the top modal. To close every modal, pass `all: true`:

```php
return back()->closeModal(all: true);
```

It may also close several modals with `levels`, and hand a `result` back to the code that opened them, as described in [Closing From the Server](/close-modal#closing-from-the-server). To close the modal from the form instead, such as for an endpoint that returns JSON, use [`closeOnSuccess`](/close-modal#closing-from-the-form):

```js
form.post('/users') // [!code --]
form.post('/users', useModal().closeOnSuccess()) // [!code ++]
```

A form in a nested modal may submit with Inertia's `useForm` or router, and `closeModal` closes only that modal.

## Title and Actions Slots

**Likelihood Of Impact: High**

The `title` slot of `Modal` is replaced by the `title` and `description` props and the `header` slot, and the `actions` slot is now the `footer` slot:

```vue
<Modal> <!-- [!code --] -->
    <template #title>Edit <v-chip>Draft</v-chip></template> <!-- [!code --] -->
<Modal> <!-- [!code ++] -->
    <template #header> <!-- [!code ++] -->
        <ModalTitle>Edit <v-chip>Draft</v-chip></ModalTitle> <!-- [!code ++] -->
    </template> <!-- [!code ++] -->

    <!-- ... -->

    <template #actions="{ close }"> <!-- [!code --] -->
    <template #footer="{ close }"> <!-- [!code ++] -->
        <v-btn @click="close">Cancel</v-btn>
    </template>
</Modal>
```

The `title` prop works as before. See [Modal Layout](/modal-layout) for the header and footer.

## Before Close

**Likelihood Of Impact: High**

The `before-close` prop of `Modal` and the `requestClose` slot prop are gone. The `close` method now runs the before-close callbacks itself, for every way a modal closes, so use `close` where you used `requestClose`. Register the callback with the `guard` or `onBeforeClose` method of `useModal`, or pass it to the `before-close` prop of the `ModalLink` or `ModalBtn` that opens the modal:

```vue
<script setup>
import { Modal } from '@inertia-vuetify/modal' // [!code --]
import { Modal, useModal } from '@inertia-vuetify/modal' // [!code ++]
import { useForm } from '@inertiajs/vue3'

const form = useForm({ name: '' })

const confirmDiscard = () => !form.isDirty || confirm('Discard your changes?') // [!code --]
useModal().guard(() => form.isDirty, 'Discard your changes?') // [!code ++]
</script>

<template>
    <Modal title="Edit" :before-close="confirmDiscard"> <!-- [!code --] -->
    <Modal title="Edit"> <!-- [!code ++] -->
        <!-- ... -->

        <template #actions="{ requestClose }"> <!-- [!code --] -->
            <v-btn @click="requestClose">Cancel</v-btn> <!-- [!code --] -->
        <template #footer="{ close }"> <!-- [!code ++] -->
            <v-btn @click="close">Cancel</v-btn> <!-- [!code ++] -->
        </template>
    </Modal>
</template>
```

A guard asks in a Vuetify [confirm dialog](/confirm-dialogs), and also covers reloads, visits to other pages, and the Back button, as described in [Unsaved Changes](/close-modal#unsaved-changes). A callback registered with `onBeforeClose` receives an event with the `reason`, as described in [Before Close](/close-modal#before-close).

In 3.x, `close()` skipped the check. To close a modal whatever its callbacks say, pass the `force` option:

```js
modal.close() // [!code --]
modal.close('programmatic', { force: true }) // [!code ++]
```

A modal that the `Esc` key, an outside click, or a swipe doesn't close bounces as before, and emits the new [`close-prevented`](/close-modal#prevented-closes) event.

## Changed Defaults

**Likelihood Of Impact: Medium**

The defaults are the ones of the original package. To keep a 3.x default, set it in your app's configuration:

| Default | 3.x | 4.0 | Keep the 3.x default |
| --- | --- | --- | --- |
| Width of modals | `2xl` | `lg` | `putConfig('modal.maxWidth', '2xl')` |
| Width of slideovers | `md` | `sm` | `putConfig('slideover.maxWidth', 'md')` |
| Modals on phones | Fullscreen below `sm` | A dialog at every width | `putConfig('modal.fullscreenBelow', 'sm')` |
| Scrolling of modals | The body scrolls, the header and footer stay | The whole card scrolls | `putConfig('modal.scroll', 'inside')` |
| Covered modals | Blurred | Cascade | `putConfig('stack', 'blur')` |
| Padding of the body | `pa-4 pa-sm-6` | The padding of `v-card-text` | `putConfig('modal.partClasses', { body: 'pa-4 pa-sm-6' })`, and the same for `slideover.partClasses` |

Slideovers keep scrolling their body, as their `scroll` option defaults to `inside`. See [`scroll`](/configuration#scroll) and [`stack`](/configuration#stack) for the options.

A `putConfig` call with an object still resets the keys you leave out to their defaults.

## Panel and Padding Classes

**Likelihood Of Impact: Medium**

The `panelClasses` and `paddingClasses` options are replaced by `partClasses`, which adds classes to each [part](/styling#part-classes) of a modal. Both options styled the element around the content, which is the `body` part:

```vue
<Modal panel-classes="bg-surface-variant" padding-classes="pa-8"> <!-- [!code --] -->
<Modal :part-classes="{ body: 'bg-surface-variant pa-8' }"> <!-- [!code ++] -->
```

The same goes for `putConfig`, where `modal.partClasses` and `slideover.partClasses` replace the `panelClasses` and `paddingClasses` of each type. On the server, replace the `panelClasses` and `paddingClasses` methods of `ModalConfig` with `partClass`:

```php
ModalConfig::make()->panelClasses('bg-surface-variant')->paddingClasses('pa-8'); // [!code --]
ModalConfig::make()->partClass('body', 'bg-surface-variant pa-8'); // [!code ++]
```

Part classes are added to the classes of a part. The `false` value that left out the padding is gone. To remove the padding of the body, add a class that undoes it, such as `pa-0`.

## Fullscreen

**Likelihood Of Impact: Medium**

The `fullscreen` option is a boolean. To fill the screen below a breakpoint, use the new [`fullscreenBelow`](/configuration#fullscreen-below) option. The largest breakpoint is named `2xl` instead of `xxl`. The `'mobile'` value and pixel widths are gone, so pick the breakpoint that fits:

```vue
<Modal fullscreen="md"> <!-- [!code --] -->
<Modal fullscreen-below="md"> <!-- [!code ++] -->
```

```js
putConfig('modal.fullscreen', 'xxl') // [!code --]
putConfig('modal.fullscreenBelow', '2xl') // [!code ++]
```

The breakpoints are still Vuetify's display thresholds, not the Tailwind widths that the documentation of the original package lists. The new [`sheetBelow`](/configuration#sheet-below) option uses the same breakpoints.

## Bottom Slideovers

**Likelihood Of Impact: Medium**

In 3.x, a slideover with `position="bottom"` was a bottom sheet as wide as its `max-width`. In 4.0, a bottom slideover spans the width of the screen and ignores `max-width`, like the new `top` position does. For a panel at the bottom that keeps its width, use a modal instead:

```vue
<Modal slideover position="bottom" max-width="md"> <!-- [!code --] -->
<Modal position="bottom" max-width="md"> <!-- [!code ++] -->
```

For a sheet on phones, with rounded corners, a grab handle, and swipe to close, use the new [`sheetBelow`](/configuration#sheet-below) option on a modal or slideover.

## CSS Classes

**Likelihood Of Impact: Medium**

The class names follow the parts of the original package. Update the selectors in your CSS and your tests:

| Element | 3.x | 4.0 |
| --- | --- | --- |
| The card | `im-modal-wrapper` | `im-modal-wrapper` and `im-modal-content` |
| The element around the content | `im-modal-content` | `im-modal-body` |
| The header, a `v-card-item` | `im-modal-title` | `im-modal-header` |
| The title inside the header | No class | `im-modal-title` |
| The footer, a `v-card-actions` | `im-modal-actions` | `im-modal-footer` |

The `im-slideover-*` classes changed the same way. See [Available Classes](/styling#available-classes) for the full list.

The package no longer marks the page beneath a modal with `aria-hidden`. Vuetify's `aria-modal` attribute, focus trap, scroll blocking, and scrim apply instead. Browser tests that worked around the attribute, such as role queries that include hidden elements to reach the page beneath an open modal, may need a change.

## Redirecting Back From a Modal

**Likelihood Of Impact: Medium**

Inertia Modal 3.x replaced Laravel's redirector so that `back()` returned to the page beneath the modals. Inertia Modal 4.x instead points the previous URL of requests made while modals are open to that page. Laravel's own `back()` and validation redirects then return there, without a custom redirector.

As a result, the `back_from_modal` helper, the `InertiaUI\Modal\Redirector` class, and the `config/inertiaui-modal.php` configuration file with its `bind_extended_redirector` option are gone. Replace each call to the helper with `back()`, and remove its `use function InertiaUI\Modal\back_from_modal;` import:

```php
return back_from_modal(); // [!code --]
return back(); // [!code ++]
```

You may delete `config/inertiaui-modal.php` from your app if you published it.

## Direct Visits to Modal URLs

**Likelihood Of Impact: Medium**

On a direct visit to a modal URL, Inertia Modal 3.x rendered the base route on the server in a subrequest and sent both pages in one response. Inertia Modal 4.x returns the modal as a regular Inertia page. The browser renders it at once over a skeleton, then loads the base URL beneath it with a regular Inertia visit, so the base route runs in its own request with all of its middleware.

The `Modal::beforeBaseRerender` and `Modal::excludeMiddlewareOnBaseUrl` methods were only needed for the subrequest, and are gone. Remove any calls to them from your service providers.

The Referer header now counts as the base URL only on Inertia requests from the same origin. A direct visit, such as a refresh, a bookmark, or a link from another site, uses the URL from `baseRoute` or `baseUrl`. See [Direct Visits](/base-route-url#direct-visits) to customize the skeleton.

## The `useModal` Function

**Likelihood Of Impact: Medium**

The state of the object that `useModal` returns is now held in computed refs: `props`, `config`, `index`, `isOpen`, `onTopOfStack`, and `shouldRender`. Read their `value` in your script. A template unwraps a ref you destructured, but not one you read from the object:

```vue
<script setup>
import { useModal } from '@inertia-vuetify/modal'

const modal = useModal()

console.log(modal.props.user) // [!code --]
console.log(modal.props.value.user) // [!code ++]
</script>

<template>
    <p v-if="modal.onTopOfStack">...</p> <!-- [!code --] -->
    <p v-if="modal.onTopOfStack.value">...</p> <!-- [!code ++] -->
</template>
```

The slot props of `Modal` and the modal that `visitModal` resolves to keep plain values. As before, `useModal` returns `null` outside a modal. See [Accessing Props Using `useModal`](/modal-props#accessing-props-using-usemodal) for the properties and methods.

## The `useModalStack` Function

**Likelihood Of Impact: Medium**

The `useModalStack` function returns the `stack` of open modals, `visitModal`, `prefetch`, `flushPrefetchedModals`, and `closeAll`. The other members of the 3.x stack, such as `push`, `visit`, and `reset`, are gone. Use `visitModal` to open a modal, `closeAll` to close every modal, and the length of `stack` to count the modals. The `stack` is a computed ref, so read `stack.value` in your script. See [The Modal Stack](/programmatic-usage#the-modal-stack) for more.

## Removed Exports

**Likelihood Of Impact: Low**

The `modalPropNames`, `dialogUtils`, and `getDialogLocation` exports are gone, along with the `CleanupFunction`, `FocusTrapOptions`, and `EscapeKeyOptions` types. The dialog utilities live in the `@inertiaui/vanilla` package, which is no longer installed with this package. Install it yourself if you use them.

The `ModalInstance` export is now only a type, so it no longer works as a value, such as in an `instanceof` check. The types of the package are the ones of `@inertiaui/modal-vue` 4, so types that described the 3.x runtime may have another name or be gone.

## The `appElement` Option

**Likelihood Of Impact: Low**

The `appElement` configuration option is gone. Remove it from your `putConfig` call.

## The `persistent` Dialog Prop

**Likelihood Of Impact: Low**

The [`closeExplicitly`](/configuration#close-explicitly) option no longer sets the `persistent` prop of the `v-dialog`, and passing `persistent` in `dialog-props` is not supported. Use `closeExplicitly`, or the new [`closeOnEscape`](/configuration#close-on-escape) option next to `closeOnClickOutside`:

```vue
<Modal :dialog-props="{ persistent: true }"> <!-- [!code --] -->
<Modal close-explicitly> <!-- [!code ++] -->
```

## The Progress Bar

**Likelihood Of Impact: Low**

An app that turns off Inertia's progress bar with `createInertiaApp({ progress: false })` needs to turn it off for modal requests as well, or a modal request that takes longer than 250 milliseconds fails, as described in [Known Limits](/introduction#known-limits):

```js
putConfig('progress', false)
```

## Non-Modal Responses

**Likelihood Of Impact: Low**

The server may redirect a modal request to a page that isn't a modal, such as the login page after the session expired. Version 3.x opened that page as a modal. Version 4.0 renders it as a regular page instead, and the promise that `visitModal` returns rejects. A route that renders its page with `Inertia::render` instead of `Inertia::modal`, without a redirect, still opens as a modal. Error responses go through Inertia's own error handling.

## The `close` Event and Reload Callbacks

**Likelihood Of Impact: Low**

The `close` event of `Modal`, `ModalLink`, and `ModalBtn` and the `onClose` option of `visitModal` now receive an object with the `reason` and the `result` the modal closed with, as described in [Closing With a Result](/close-modal#closing-with-a-result). The `onSuccess` callback of a modal's `reload` method now receives the modal's props after the reload.

## The `Modal` Class

**Likelihood Of Impact: Low**

`Inertia::modal` now accepts everything `Inertia::render` accepts, such as `Arrayable` props, a `ProvidesInertiaProperties` class, and an enum as the component name. As a result, the `getComponent` method of the `InertiaUI\Modal\Modal` class may return an enum, and the `getProps` method may return an `Arrayable` or `ProvidesInertiaProperties` instance. Code that only returns `Inertia::modal` from controllers needs no change.

## Dusk Macros

**Likelihood Of Impact: Low**

The `InertiaUI\Modal\Testing\DuskModalMacros` class is gone. Remove your `Browser::mixin` call for it. To test that a route responds with a modal, you may use the new `assertModal` assertion, as described in [Testing](/testing).

## Headless Mode

**Likelihood Of Impact: Low**

A custom UI built on `HeadlessModal` keeps working with these changes:

- The `modal-event` event is gone. Listen for each event by its name, as described in [Event Bus](/event-bus).
- The `close` slot prop runs the before-close callbacks and returns a promise that resolves to whether the modal closed.
- The slot has a new `afterEnter` function next to `afterLeave`. Call it once your enter transition has finished, so the `after-enter` event fires, as described in [Headless Mode](/headless-mode).

## The `getMaxWidth` Function

**Likelihood Of Impact: Low**

The `getMaxWidth` function returns the width of `lg` for a missing or unknown token, where it returned the width of `2xl`. Pass the fallback as the second argument to keep the old result:

```js
getMaxWidth(width) // [!code --]
getMaxWidth(width, '2xl') // [!code ++]
```

## Known Limits

**Likelihood Of Impact: Low**

A few things of the original package work differently with Vuetify, such as the `confirm` prop of `ModalLink`. The package also adds about 33 kB (gzipped) to your bundle compared to 3.x, because `@inertiaui/modal-vue` ships its own dialog in the same file. See [Known Limits](/introduction#known-limits) for the list.
