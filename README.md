# @inertia-vuetify/modal

[![Latest Version on npm](https://img.shields.io/npm/v/@inertia-vuetify/modal.svg?style=for-the-badge)](https://www.npmjs.com/package/@inertia-vuetify/modal)
[![GitHub Tests Action Status](https://img.shields.io/github/actions/workflow/status/inertia-vuetify/modal/ci.yml?branch=master&label=tests&style=for-the-badge)](https://github.com/inertia-vuetify/modal/actions?query=workflow%3ACI+branch%3Amaster)
[![Total Downloads](https://img.shields.io/npm/dt/@inertia-vuetify/modal.svg?style=for-the-badge)](https://www.npmjs.com/package/@inertia-vuetify/modal)

Open any Inertia.js route in a Vuetify modal, slideover, or bottom sheet without changing your routes or controllers. The package is the Vuetify frontend for [Inertia Modal](https://inertiaui.com/inertia-modal/docs): it builds on [`@inertiaui/modal-vue`](https://github.com/inertiaui/modal) 4, re-exports its engine, and replaces its Tailwind components with a `v-dialog` and `v-card`. On the server, you use the [`inertiaui/modal`](https://github.com/inertiaui/modal) Laravel package as it is.

Try it in the [live demo](https://modal-ary.pages.dev).

## Features

- ✅ **Same API as `@inertiaui/modal-vue` 4** - `Modal`, `ModalLink`, `visitModal`, `useModal` and the same options, no Tailwind needed
- ✅ **Vuetify 4 styling** - `v-dialog`, `v-card` and your Vuetify theme, icons, locale and defaults
- ✅ **Zero backend configuration** - Works with existing Inertia.js routes
- ✅ **Modals, slideovers and bottom sheets** - On four sides, fullscreen, or as a sheet on phones, with swipe to close
- ✅ **Header and footer** - Title, description and actions that stay in place while the body scrolls
- ✅ **Server-driven closing** - `back()->closeModal()`, with a result for the code that opened the modal
- ✅ **Unsaved-changes guard** - Asks before closing, leaving the page, or going back
- ✅ **Confirm and alert dialogs** - `confirm()` and `alert()` as Vuetify dialogs
- ✅ **`ModalBtn`** - A Vuetify button that opens a modal and shows a loading state
- ✅ **Nested/stacked modals** - Covered modals cascade, dim, blur or hide
- ✅ **Modal URLs** - Browser history, direct visits, prefetching and instant modals
- ✅ **TypeScript** - Typed props, slots, events and exposed methods

## Installation

```bash
composer require inertiaui/modal:^4.0.0
npm install @inertia-vuetify/modal
```

### Requirements

This package requires these peer dependencies:

- `vue` ^3.5.0
- `vuetify` ^4.2.0
- `@inertiajs/vue3` ^3.11.0 (and its `@inertiajs/core`)

On the Laravel side, [`inertiaui/modal`](https://github.com/inertiaui/modal) 4 requires PHP 8.3+, Laravel 12 or 13, and `inertiajs/inertia-laravel` 3.8+.

The package installs `@inertiaui/modal-vue` as its own dependency, so import everything from `@inertia-vuetify/modal`. The close button uses Vuetify's `$close` icon alias, so it follows whichever icon set you configured.

The package ships as ESM only and does not need a stylesheet import.

## Quick Start

### 1. Configure Inertia.js

Install Vuetify and the modals in the `withApp` option of `createInertiaApp`:

```js
import { createInertiaApp } from '@inertiajs/vue3'
import { withModal } from '@inertia-vuetify/modal'
import { createVuetify } from 'vuetify'

createInertiaApp({
    withApp(app, options) {
        app.use(createVuetify())
        withModal(app, options)
    },
})
```

An app that mounts itself with a `setup` function wraps Inertia's `App` in `ModalRoot` instead; see [Custom App Mounting](docs/custom-app-mounting.md).

### 2. Link to the modal

`ModalBtn` is a Vuetify button that opens a route in a modal. It accepts every `v-btn` and `ModalLink` prop, shows a loading spinner while the modal loads, and still opens a new tab on Ctrl/Cmd-click:

```vue
<script setup>
import { ModalBtn, ModalLink } from '@inertia-vuetify/modal'
</script>

<template>
    <ModalBtn href="/users/create" color="primary">Create User</ModalBtn>

    <!-- Or a plain link -->
    <ModalLink href="/users/create">Create User</ModalLink>
</template>
```

### 3. Wrap the page content with Modal

```vue
<script setup>
import { Modal } from '@inertia-vuetify/modal'
import { useForm } from '@inertiajs/vue3'

const form = useForm({ name: '' })
</script>

<template>
    <Modal title="Create User" description="Add a member to your team.">
        <v-form id="create-user" @submit.prevent="form.post('/users')">
            <v-text-field v-model="form.name" label="Name" :error-messages="form.errors.name" />
        </v-form>

        <template #footer="{ close }">
            <v-btn variant="text" @click="close">Cancel</v-btn>
            <v-btn type="submit" form="create-user" color="primary" :loading="form.processing">Save</v-btn>
        </template>
    </Modal>
</template>
```

The `title` and `description` name the dialog for screen readers and render in a header, and the `#footer` slot renders in the card's actions. With `scroll="inside"`, both stay in place while the body scrolls.

### 4. Close the modal from the controller

A redirect back keeps the modal open, so validation errors show in it. Close it once the form succeeds:

```php
return back()->closeModal();
```

## Usage Examples

### Slideovers, sheets and fullscreen

```vue
<ModalBtn href="/settings" slideover>Settings</ModalBtn>
<ModalBtn href="/settings" slideover position="left">Settings</ModalBtn>
<ModalBtn href="/filters" slideover position="bottom">Filters</ModalBtn>

<!-- A modal that is a bottom sheet or fullscreen on small screens -->
<ModalBtn href="/share" sheet-below="sm">Share</ModalBtn>
<ModalBtn href="/posts/create" fullscreen-below="md">New Post</ModalBtn>
```

The breakpoints are Vuetify's display thresholds, so they follow `createVuetify({ display })`.

### Size and position

```vue
<ModalBtn href="/users/create" max-width="4xl">Create User</ModalBtn>
<ModalBtn href="/users/create" position="top">Create User</ModalBtn>
```

### Unsaved changes

A guard asks in a Vuetify confirm dialog before unsaved changes get lost: on the close button, Escape, a click outside, a swipe, a visit to another page, and the Back button.

```vue
<script setup>
import { Modal, useModal } from '@inertia-vuetify/modal'
import { useForm } from '@inertiajs/vue3'

const form = useForm({ name: '' })

useModal().guard(() => form.isDirty, 'Discard your changes?')
</script>
```

### Confirm and alert

```js
import { router } from '@inertiajs/vue3'
import { alert, confirm } from '@inertia-vuetify/modal'

if (await confirm({ title: 'Delete the user?', confirmText: 'Delete', variant: 'destructive' })) {
    router.delete(`/users/${user.id}`)
}

await alert('Export started')
```

### Results from nested modals

A modal may hand a value back to the code that opened it, with `resolve(value)` in the browser or `back()->closeModal(result: ...)` on the server:

```vue
<ModalBtn href="/roles" @close="({ result }) => result && (form.role = result)">Change role</ModalBtn>
```

### Local modal (no route required)

```vue
<script setup>
import { Modal, ModalBtn } from '@inertia-vuetify/modal'
</script>

<template>
    <ModalBtn href="#contact">Contact</ModalBtn>

    <Modal name="contact" title="Contact">
        <!-- ... -->
    </Modal>
</template>
```

Components rendered inside a modal can call `useModal()` to get the modal, including inside local modals.

### Programmatic usage

```js
import { visitModal } from '@inertia-vuetify/modal'

const modal = await visitModal('/users/create', {
    navigate: true,
    config: { maxWidth: 'xl', scroll: 'inside' },
})

const { reason, result } = await modal.closed
```

## Configuration

### Modal props

| Prop                     | Type                | Default (modal / slideover) | Description                                                           |
| ------------------------ | ------------------- | --------------------------- | --------------------------------------------------------------------- |
| `slideover`              | Boolean             | `false`                     | Render as a slideover instead of a modal                              |
| `position`               | String              | `'center'` / `'right'`      | `top`, `center`, `bottom` for modals; a side for slideovers           |
| `max-width`              | String              | `'lg'` / `'sm'`             | `sm` (384px) to `7xl` (1280px), or `full`                             |
| `fullscreen`             | Boolean             | `false`                     | Fill the screen                                                       |
| `fullscreen-below`       | String/`false`      | `false`                     | Fill the screen below a breakpoint (`sm` to `2xl`)                    |
| `sheet-below`            | String/`false`      | `false`                     | Show as a bottom sheet below a breakpoint                             |
| `scroll`                 | String              | `'outside'` / `'inside'`    | `inside` scrolls the body between the header and footer               |
| `stack`                  | String              | `'cascade'`                 | Look while covered: `cascade`, `dim`, `blur`, `hide`, `none`          |
| `close-button`           | Boolean             | `true`                      | Show the close button                                                 |
| `close-explicitly`       | Boolean             | `false`                     | Only close via the close button or programmatically                   |
| `close-on-click-outside` | Boolean             | `true`                      | Close on a click outside                                              |
| `close-on-escape`        | Boolean             | `true`                      | Close on Escape                                                       |
| `swipe-to-close`         | Boolean             | `true`                      | Close slideovers and sheets with a swipe toward their edge            |
| `blocking`               | Boolean             | `true`                      | `false` leaves the page beneath usable                                |
| `initial-focus`          | String/Element      | -                           | What to focus once the modal opens                                    |
| `final-focus`            | String/Element      | -                           | What to focus once the modal closes, instead of the opener            |
| `reload-on-close`        | Boolean/String/Object | `false`                   | Reload what is beneath once the user closes the modal; `'all'` reloads every open modal |
| `portal`                 | String/Element      | `'body'`                    | The element the dialog is attached to                                 |
| `role`                   | String              | `'dialog'`                  | `dialog` or `alertdialog`                                             |
| `part-classes`           | Object              | `{}`                        | Classes to add per part, e.g. `{ body: 'pa-8' }`                      |
| `title`, `description`   | String              | -                           | Header texts that name and describe the dialog (`Modal` only)         |
| `dialog-props`           | Object              | -                           | Extra `v-dialog` props, e.g. `{ scrim: 'primary' }` (`Modal` only)    |
| `card-props`             | Object              | -                           | Extra `v-card` props, e.g. `{ color: 'surface-variant' }` (`Modal` only) |

All props except the `Modal`-only ones also work on `ModalLink`, `ModalBtn`, and in `visitModal`'s `config`. Props set on a link or visit win over the ones on the `Modal`, which win over the defaults from `putConfig`. See [Configuration](docs/configuration.md) for each of them.

### Default configuration

```js
import { putConfig } from '@inertia-vuetify/modal'

putConfig({
    stack: 'blur',
    modal: {
        maxWidth: 'xl',
        fullscreenBelow: 'sm',
    },
    slideover: {
        position: 'left',
    },
})

putConfig('modal.closeButton', false)
```

With an object, the keys you leave out get their defaults; a dot-notation key leaves the others as they are. `resetConfig()` restores the defaults.

### Vuetify defaults

Style every modal through Vuetify's [global defaults](https://vuetifyjs.com/en/features/global-configuration/) under the `InertiaModal` key, without touching other dialogs. Content defaults nest under `VDialog`, like Vuetify's own dialogs:

```js
createVuetify({
    defaults: {
        InertiaModal: {
            VDialog: {
                scrim: 'primary',
                VCard: { rounded: 'xl' },
                VBtn: { variant: 'tonal' },
            },
        },
    },
})
```

## API Reference

### `<Modal>`

**Slots:** `default`, `header` and `footer`. Each receives the modal's props plus `close()`, `resolve(result)`, `reload()`, `setOpen(open)`, `emit(event, ...args)`, `getParentModal()`, `getChildModal()`, `id`, `index`, `isOpen`, `onTopOfStack`, `loading`, `config` and `modalContext`.

**Events:** `@close`, `@close-prevented`, `@focus`, `@blur`, `@success`, `@after-enter`, `@after-leave`, plus any event emitted from the modal (for example `@user-created`).

**Methods (via ref):** `close()`, `resolve(result)`, `reload()`, `setOpen(open)`, `emit(event, ...args)`, `getParentModal()`, `getChildModal()`, and the `isOpen`, `onTopOfStack`, `config`, `props`, `id` and `index` getters.

`ModalHeader`, `ModalTitle`, `ModalDescription` and `ModalFooter` render the same card parts anywhere in the default slot.

### `<ModalBtn>`

A `v-btn` rendered by `ModalLink`, with a loading state. Accepts all `v-btn` props and the `ModalLink` props below except `as`; `position`, `max-width` and `replace` go to the modal. The `default`, `prepend`, `append` and `loader` slots receive `loading`.

### `<ModalLink>`

Besides the modal props it accepts `href`, `method`, `data`, `headers`, `as`, `navigate`, `replace`, `instant`, `progress`, `confirm`, `before-close`, `query-string-array-format`, `prefetch`, `cache-for` and `cache-tags`, and emits `@start`, `@success`, `@error`, `@close`, `@close-prevented`, `@after-enter`, `@after-leave`, `@focus`, `@blur`, `@prefetching` and `@prefetched`. Ctrl/Cmd-clicks on a link are left to the browser, so they still open a new tab.

### Functions

- `useModal()` - The modal the component renders in, or `null` outside a modal
- `visitModal(url, options)` - Open a modal programmatically; resolves to the modal
- `confirm(options)`, `alert(options)` - Vuetify confirm and alert dialogs
- `putConfig(key, value)`, `getConfig(key)`, `resetConfig()` - Default configuration
- `prefetch(url, options)`, `flushPrefetchedModals(tags)` - Prefetch cache
- `useModalStack()` - The open modals, `reloadAll()` and `closeAll()`
- `getMaxWidth(token)` - The width of a `max-width` value

The package also exports `HeadlessModal`, `ModalRoot`, `withModal`, `Deferred`, `WhenVisible`, `InfiniteScroll` and the types of `@inertiaui/modal-vue`.

## Styling

Modals use your Vuetify theme, so colors, elevation and typography follow it. Use `card-props` and `dialog-props` for one modal, `part-classes` for single parts, and the `InertiaModal` defaults for all of them.

For further customization, target the `im-` classes: `im-modal-dialog`, `im-modal-content` (the card), `im-modal-header`, `im-modal-title`, `im-modal-description`, `im-modal-body`, `im-modal-footer`, the matching `im-slideover-*` classes, `im-close-button` and `im-sheet-handle`. Dialogs are teleported, so use global (unscoped) selectors. See [Styling](docs/styling.md).

## Server-side rendering

`withApp` also runs on the server. Vuetify components import their own CSS, so let Vite bundle this package and Vuetify for the SSR build, and pass `ssr: true` to Vuetify:

```js
// vite.config.js
export default defineConfig({
    ssr: {
        noExternal: ['vuetify', '@inertia-vuetify/modal'],
    },
})
```

```js
createInertiaApp({
    withApp(app, options) {
        app.use(createVuetify({ ssr: options.ssr }))
        withModal(app, options)
    },
})
```

The base page renders on the server. On a direct visit to a modal URL, the server renders a skeleton, and the modal opens once the app hydrates.

## Known limits

- `useNativeDialog` has no effect, and `persistent` in `dialog-props` is not supported (use `close-explicitly`).

See [Known Limits](docs/introduction.md#known-limits) for the full list.

## Documentation

- Getting started: [Introduction](docs/introduction.md), [Requirements](docs/requirements.md), [Installation](docs/installation.md), [Custom App Mounting](docs/custom-app-mounting.md), [Upgrade Guide](docs/upgrade-guide.md)
- Modals: [Basic Usage](docs/basic-usage.md), [Configuration](docs/configuration.md), [Modal Layout](docs/modal-layout.md), [Styling](docs/styling.md), [Close Modal](docs/close-modal.md), [Confirm and Alert Dialogs](docs/confirm-dialogs.md), [Local Modals](docs/local-modals.md), [Programmatic Usage](docs/programmatic-usage.md)
- Routing and stacks: [Base Route / URL](docs/base-route-url.md), [Nested / Stacked Modals](docs/nested-stacked-modals.md), [Event Bus](docs/event-bus.md), [Prefetching and Instant Modals](docs/prefetching.md)
- Props: [Modal Props](docs/modal-props.md), [Reload Props](docs/reload-props.md), [Deferred Props](docs/deferred-props.md), [Lazy Props](docs/lazy-props.md), [Load When Visible](docs/load-when-visible.md), [Infinite Scroll](docs/infinite-scroll.md)
- More: [Headless Mode](docs/headless-mode.md), [Testing](docs/testing.md)

## Migration

- From `@inertia-vuetify/modal` 3.x: follow the [Upgrade Guide](docs/upgrade-guide.md).
- From `@inertiaui/modal-vue` 4: install this package, change the imports to `@inertia-vuetify/modal`, remove the `theme.css` import, and replace Tailwind classes in `part-classes` and `putConfig` with Vuetify utility classes. Check the [known limits](docs/introduction.md#known-limits).

## Development

```bash
bun install
bunx playwright install chromium-headless-shell   # once, for the browser tests
bun run test        # Vitest: unit tests and real-browser component tests
bun run lint        # oxlint
bun run format      # oxfmt
bun run typecheck   # vue-tsc
bun run build       # Library and type declarations in dist/
bun run dev         # Demo site in example/ at http://localhost:3000, with a backend faked in the browser
```

`demo-app/` is a Laravel 13 app for testing routed modals against the package source, with Playwright end-to-end tests; see [AGENTS.md](AGENTS.md) for its commands.

## Contributing

Contributions are welcome! Use [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, ...); release-please derives versions and the changelog from them.

## License

MIT

## Credits

The modal engine is [InertiaUI Modal](https://github.com/inertiaui/modal) by Pascal Baljet / Protone Media, which also provides the Laravel package this one works with. See [LICENSE](LICENSE).

## Related Packages

- [InertiaUI Modal](https://inertiaui.com/inertia-modal/docs) - The Laravel package and the original Tailwind frontends
- [Inertia.js](https://inertiajs.com/)
- [Vuetify](https://vuetifyjs.com/)
