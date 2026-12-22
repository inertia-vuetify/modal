# Introduction

`@inertia-vuetify/modal` is the Vuetify frontend for [Inertia Modal](https://inertiaui.com/inertia-modal/docs). With Inertia Modal, your controllers render modals and slideovers the way they render pages. A form in a modal submits with Inertia's `useForm`, shows its validation errors in the modal, and closes the modal once the controller redirects with `closeModal()`. Modals stack on top of each other, and a modal may get its own URL, so the Back button closes it and a direct visit opens it over the page beneath.

The package builds on [`@inertiaui/modal-vue`](https://github.com/inertiaui/modal), the original Vue package of Inertia Modal. It re-exports that package's engine (`ModalLink`, `HeadlessModal`, `visitModal`, `useModal`, the configuration, and the rest) and replaces its Tailwind components with Vuetify ones: a `v-dialog` with a `v-card`, in your Vuetify theme. On the server, you use the [`inertiaui/modal`](https://github.com/inertiaui/modal) Laravel package as it is.

The package includes:

- Modals, slideovers on four sides, and [bottom sheets](configuration.md#sheet-below), rendered with Vuetify, without Tailwind CSS
- Zero backend configuration on Laravel
- [Direct visits](base-route-url.md#direct-visits) to modal URLs, with the page beneath loaded under the modal
- [Browser history](base-route-url.md#browser-history) for modals: Back closes the top modal and Forward reopens it
- [Nested and stacked modals](nested-stacked-modals.md), or a modal that [replaces](nested-stacked-modals.md#replacing-a-modal) the one beneath it
- [Closing modals from the server](close-modal.md#closing-from-the-server) after a form submission, and [results](close-modal.md#closing-with-a-result) for the code that opened them
- [Before-close callbacks](close-modal.md#before-close) and [guards for unsaved changes](close-modal.md#unsaved-changes) that may keep a modal open
- [Confirm and alert dialogs](confirm-dialogs.md) in the look of your modals
- [`ModalBtn`](basic-usage.md#modalbtn-component), a Vuetify button that opens a modal and shows a loading state
- [Local modals](local-modals.md) with props from the code that opens them
- [Reloading](reload-props.md) a modal, the [whole stack](reload-props.md#reloading-the-stack), or the page once a modal [closes](configuration.md#reload-on-close), and [polling](reload-props.md#polling), [deferred](deferred-props.md), [load-when-visible](load-when-visible.md), and [infinite scroll](infinite-scroll.md) props in modals
- [Prefetching](prefetching.md#prefetching) and [instant modals](prefetching.md#instant-modals) for faster modal loading
- [Fullscreen modals](configuration.md#fullscreen), a [non-blocking mode](configuration.md#blocking), and [swipe to close](configuration.md#swipe-to-close) on touch screens
- Styling through [Vuetify defaults](styling.md#vuetify-defaults), `v-dialog` and `v-card` props, and part classes
- [Headless mode](headless-mode.md)
- Server-side rendering support
- [Assertions](testing.md) for modal responses in your tests
- [TypeScript type definitions](requirements.md#typescript-support)

## Example

The package comes with two main components: `Modal` and `ModalLink`. `ModalLink` works like Inertia's [built-in `Link` component](https://inertiajs.com/links), but it opens the linked route in a modal instead of visiting it as a page. To open a link in a modal, replace `Link` with `ModalLink`:

```vue
<script setup>
import { ModalLink } from '@inertia-vuetify/modal'
</script>

<template>
    <ModalLink href="/users/create">Create User</ModalLink>
</template>
```

The page you linked to may then use the `Modal` component to wrap its content in a modal:

```vue
<script setup>
import { Modal } from '@inertia-vuetify/modal'
</script>

<template>
    <Modal title="Create User">
        <v-form>
            <!-- Form fields -->
        </v-form>
    </Modal>
</template>
```

Your routes and controllers stay the same. See [Basic Usage](basic-usage.md) for everything the two components do, and the [live demo](https://modal-ary.pages.dev) to try them.

## Known Limits

The package takes its options from the original package, so the documentation of [Inertia Modal](https://inertiaui.com/inertia-modal/docs) applies to the engine and the server. A few things work differently, because Vuetify renders the dialog:

- The `useNativeDialog` option has no effect.
- The `portalContainer` of `useModal` stays `null`. Vuetify's menus, selects, and tooltips work inside a modal on their own.
- `persistent` in [`dialog-props`](styling.md#dialog-and-card-props) is not supported. Use [`close-explicitly`](configuration.md#close-explicitly) instead.
- The breakpoints of [`fullscreen-below`](configuration.md#fullscreen-below) and [`sheet-below`](configuration.md#sheet-below) are Vuetify's display thresholds, not Tailwind's widths.
- A [stack style](configuration.md#stack) is drawn without measuring the modal in front, so a small modal beneath a larger one doesn't show past it.
- On a [direct visit](base-route-url.md#direct-visits) to a modal whose base page is itself a modal, the modal beneath appears once the one above it closes.
