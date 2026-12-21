# Custom App Mounting

The `withModal` function from the [Inertia.js configuration](installation.md#inertiajs-configuration) covers most apps. To mount the app with your own `setup` function instead, wrap Inertia's `App` in the `ModalRoot` component. `ModalRoot` renders the modal stack next to your pages, and renders the [skeleton](base-route-url.md#skeleton) beneath a modal that opens on a [direct visit](base-route-url.md#direct-visits). It reads the initial page from the `App`, so it needs no props of its own. `ModalRoot` throws an error when it finds no `App` among its children.

Render `ModalRoot` with the Inertia `App` as its default slot:

```js
import { createInertiaApp } from '@inertiajs/vue3'
import { ModalRoot } from '@inertia-vuetify/modal' // [!code ++]
import { createApp, h } from 'vue'
import { createVuetify } from 'vuetify'

createInertiaApp({
    setup({ el, App, props, plugin }) {
        createApp({ render: () => h(App, props) }) // [!code --]
        createApp({ render: () => h(ModalRoot, () => h(App, props)) }) // [!code ++]
            .use(plugin)
            .use(createVuetify())
            .mount(el)
    },
})
```

Inside the slot, the `App` may sit inside other elements, or in the default slot of a provider component.

## Skeleton

To use another [skeleton](base-route-url.md#skeleton) than the one from the configuration, pass a component to the `skeleton` prop of `ModalRoot`:

```js
import { ModalRoot } from '@inertia-vuetify/modal'
import AppSkeleton from './Layouts/AppSkeleton.vue'

createInertiaApp({
    setup({ el, App, props, plugin }) {
        createApp({ render: () => h(ModalRoot, { skeleton: AppSkeleton }, () => h(App, props)) })
            .use(plugin)
            .use(createVuetify())
            .mount(el)
    },
})
```

You may also render the skeleton in the `skeleton` slot of `ModalRoot`. Unlike the component from the prop, the slot doesn't receive the props of the modal page. The prop takes precedence over the slot, and both take precedence over the `skeleton` configuration option:

```js
h(ModalRoot, null, {
    default: () => h(App, props),
    skeleton: () => h(AppSkeleton),
})
```

## Loading Panel

The `loading` prop of `ModalRoot` takes a component for the [loading panel](configuration.md#loading-panel) of instant modals, and takes precedence over the `loading` configuration option. The `loading` slot of `ModalRoot` is the loading panel itself, so give its content a `Modal` at its root.

## Server-Side Rendering

A custom `setup` function in your `ssr.js` file wraps the app in `ModalRoot` the same way. On a direct visit to a modal URL, the server renders the skeleton, and the modal opens once the page hydrates in the browser.
