# Installation

Install the Inertia Modal Laravel package with Composer, then this package from npm.

## Composer Installation

```bash
composer require inertiaui/modal:^4.0.0
```

The Composer package also contains the original Vue and React packages. You don't need to link them into your project: this package installs `@inertiaui/modal-vue` as its own dependency. A second copy would keep its own modal stack, so import everything from `@inertia-vuetify/modal`.

## NPM Installation

```bash
npm install @inertia-vuetify/modal
```

## Inertia.js Configuration

Inertia Modal hooks into your Inertia app through the `withApp` option of `createInertiaApp`. Install Vuetify in that function, then call the `withModal` function from the package:

```js
import { createInertiaApp } from '@inertiajs/vue3'
import { withModal } from '@inertia-vuetify/modal' // [!code ++]
import { createVuetify } from 'vuetify'

createInertiaApp({
    withApp(app, options) {
        app.use(createVuetify())
        withModal(app, options) // [!code ++]
    },
})
```

The `withModal` function sets up the modals only, so the function you pass to `withApp` installs Vuetify as well.

Modals render next to your pages, inside Inertia's app. Anything you install on the app, such as Vuetify or another Vue plugin, reaches the modals as well. A provider in a persistent layout doesn't, as the modals render outside the layout.

Inertia accepts either `withApp` or a `setup` function, not both. To mount the app with your own `setup` function, use the `ModalRoot` component, as described in [Custom App Mounting](custom-app-mounting.md).

## Vuetify Configuration

The package renders with Vuetify components and ships no stylesheet, so there is nothing to import besides Vuetify's own styles. The close button uses Vuetify's `$close` icon alias and the `$vuetify.close` locale message, so it follows your icon set and language. See [Styling](styling.md) to change the look of the modals.

## Server-Side Rendering

The `withApp` option also runs during server-side rendering, so `withModal` covers SSR as well. Pass `ssr: true` to Vuetify on the server:

```js
createInertiaApp({
    withApp(app, options) {
        app.use(createVuetify({ ssr: options.ssr }))
        withModal(app, options)
    },
})
```

Vuetify components import their own CSS, so let Vite bundle Vuetify and this package into the SSR build:

```js
// vite.config.js
export default defineConfig({
    ssr: {
        noExternal: ['vuetify', '@inertia-vuetify/modal'],
    },
})
```

On a direct visit to a modal URL, the server renders the [skeleton](base-route-url.md#skeleton), and the modal opens once the page hydrates in the browser.
