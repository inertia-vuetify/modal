# Programmatic Usage

The `visitModal` function opens a modal from your own code, as described in [Basic Usage](basic-usage.md#programmatic-usage). It also opens components, accepts options for the visit, and resolves to the modal it opens. The `useModalStack` function gives any component access to the open modals.

## Opening a Component

You may also pass a component to the `visitModal` function, such as a confirmation dialog you open from a store, a composable, or the action of a snackbar. The component needs no route and no `Modal` on the page. Its root is a `Modal` or `HeadlessModal` component, and it receives the `props` option as its props:

```vue
<!-- ConfirmDelete.vue -->
<script setup>
import { Modal } from '@inertia-vuetify/modal'

defineProps({ name: String })
</script>

<template>
    <Modal :title="`Delete ${name}?`" max-width="sm">
        <template #footer="{ close, resolve }">
            <v-btn @click="close">Cancel</v-btn>
            <v-btn color="error" @click="resolve(true)">Delete</v-btn>
        </template>
    </Modal>
</template>
```

The code that opens it may then wait for the [result](close-modal.md#closing-with-a-result) the modal closes with:

```js
import { visitModal } from '@inertia-vuetify/modal'
import { router } from '@inertiajs/vue3'
import ConfirmDelete from './ConfirmDelete.vue'

const modal = await visitModal(ConfirmDelete, { props: { name: user.name } })
const { result } = await modal.closed

if (result) {
    router.delete(`/users/${user.id}`)
}
```

A component modal stacks on other modals, may [replace](nested-stacked-modals.md#replacing-a-modal) the top modal, runs [before-close callbacks](close-modal.md#before-close), and emits events like a modal from a URL. It renders inside Inertia's app, so it reaches Vuetify and the other plugins of the app. The [`useModal`](modal-props.md#accessing-props-using-usemodal) function works in the components inside it. A component modal has no URL, so the `navigate` option and the request options don't apply to it.

## Options

The `visitModal` function accepts an object of options as its second argument:

```js
visitModal('/users/create', {
    method: 'post',
    data: { default_name: 'John Doe' },
    headers: { 'X-Header': 'Value' },
    queryStringArrayFormat: 'brackets',
    navigate: true,
    replace: false,
    instant: false,
    progress: { delay: 250 },
    config: {
        slideover: true,
    },
    listeners: {},
    beforeClose: ({ reason, cancelable, cancel }) => {},
    onStart: () => console.log('Start visiting modal'),
    onSuccess: () => console.log('Modal visit successful'),
    onError: () => console.log('Modal visit failed'),
    onAfterEnter: () => console.log('Modal finished its enter animation'),
    onClose: ({ reason, result }) => console.log('Modal closed'),
    onAfterLeave: () => console.log('Modal removed from DOM'),
    onClosePrevented: ({ reason, preventedBy }) => console.log('Modal stayed open'),
})
```

Modals open in the browser only, so call `visitModal` from an event handler or a lifecycle hook such as `onMounted`, never while a component renders on the server.

The `config` option customizes the behavior and style of the modal, and takes the props listed in [Configuration](configuration.md). The `queryStringArrayFormat` option may be `brackets` or `indices`. The `instant` option opens the modal at once with a loading panel, like the [`instant`](prefetching.md#instant-modals) prop of the `ModalLink` component. The other options are covered on their own pages: `navigate` in [Base Route / URL](base-route-url.md), `replace` in [Nested / Stacked Modals](nested-stacked-modals.md#replacing-a-modal), `listeners` in [Event Bus](event-bus.md), and `beforeClose`, `onClose`, and `onClosePrevented` in [Close Modal](close-modal.md).

## The Modal Instance

The `visitModal` function returns a promise that resolves to the modal once it opens. The modal has the same properties and methods as the object the [`useModal`](modal-props.md#accessing-props-using-usemodal) function returns, though its state values are plain values instead of computed refs:

```js
const modal = await visitModal('/users/create')

modal.on('userCreated', (user) => console.log(user))
```

Its `closed` property is a promise that resolves once the modal closes, with the `reason` and the `result` it closed with. See [Closing With a Result](close-modal.md#closing-with-a-result) for more. For an [instant modal](prefetching.md#instant-modals), `visitModal` resolves to the modal once its page shows, or to the closed modal once the user closes it before that.

## Non-Modal Responses

A modal route may return `Inertia::render` instead of `Inertia::modal`. Its page still opens as a modal, without a [base route](base-route-url.md) for direct visits. A modal request that the server redirects to another page, such as the login page after the session expired, renders that page as a regular page instead, and the promise that `visitModal` returns rejects. Error responses go through Inertia's own error handling, like a regular visit.

### Asset Version Changes

Once your [assets changed](https://inertiajs.com/docs/v3/advanced/asset-versioning), such as after a deploy, Inertia answers a modal request with a full page visit to the modal URL, like it does for a regular visit. The modal then opens over the page it was opened from, not over its [base route](base-route-url.md). The promise that `visitModal` returns resolves to a closed modal with the `navigation` reason.

Before it leaves the page, the package fires Inertia's [`location` event](https://inertiajs.com/docs/v3/advanced/events#location), like the router does. To show a "new version available" message instead, cancel the event:

```js
import { router } from '@inertiajs/vue3'

router.on('location', (event) => {
    if (event.detail.versionChange) {
        event.preventDefault()
        showBanner('A new version is available.')
    }
})
```

The page then keeps its old assets, and the modal doesn't open. The next `GET` request fires the event again, until the page reloads, such as with `window.location.reload()`.

## The Modal Stack

The `useModalStack` function gives any component access to the open modals. It returns the modals from bottom to top as `stack`, together with the `visitModal`, `prefetch`, `flushPrefetchedModals`, `reloadAll`, and `closeAll` functions:

```js
import { useModalStack } from '@inertia-vuetify/modal'

const { stack, closeAll } = useModalStack()
```

The `stack` holds modal instances, like the one `visitModal` resolves to. It is a computed ref, so read `stack.value` in your script.

The function also returns `baseUrl`, the URL of the page beneath the modals, which differs from the address bar while a modal opened with [`navigate`](base-route-url.md#open-a-modal-with-its-url) shows its own URL there. It is a computed ref as well, and `null` while the stack is empty, and for a modal visited directly without a [base URL](base-route-url.md).

The `reloadAll` function reloads the page beneath and every open modal, as described in [Reloading the Stack](reload-props.md#reloading-the-stack).

The `closeAll` function closes every modal, top first, and runs their [before-close callbacks](close-modal.md#before-close). To skip the callbacks and the leave transitions, pass `true`:

```js
closeAll(true)
```
