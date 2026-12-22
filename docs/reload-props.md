# Reload Props

Like [regular Inertia pages](https://inertiajs.com/docs/v3/data-props/partial-reloads), a modal may reload its props without a full page refresh. The request goes to the modal's own URL, and the page beneath the modals stays as it is. To reload the props, use the `reload` slot prop of the `Modal` component:

```vue
<script setup>
defineProps(['permissions', 'roles'])
</script>

<template>
    <Modal #default="{ reload }">
        <v-btn @click="reload()">
            Reload all
        </v-btn>
    </Modal>
</template>
```

To reload only some props, pass the `only` or `except` option:

```js
reload({ only: ['permissions'] })
reload({ except: ['roles'] })
```

Like regular Inertia requests, a reload may send data and headers, and use another HTTP method:

```js
reload({ data: { email: 'john.doe@example.com' } })
reload({ headers: { 'X-Custom-Header': 'value' } })
reload({ method: 'post' })
```

After a reload, the modal takes the URL of the response, so the data of a `GET` reload stays in the query string of later reloads. To keep the modal's URL as it is, pass the `preserveUrl` option:

```js
reload({ data: { search: 'john' }, preserveUrl: true })
```

Props the server marks with `Inertia::merge` or `Inertia::deepMerge` are merged into the current props instead of replacing them. To replace a merge prop instead, pass its name to the `reset` option:

```js
reload({ reset: ['activities'] })
```

Laravel sends the validation errors with every response, so a partial reload clears the errors the modal received. Deferred props, polls, and the `WhenVisible` and `InfiniteScroll` components keep them, unless the response has new errors. To do the same for a reload, pass the `preserveErrors` option:

```js
reload({ only: ['roles'], preserveErrors: true })
```

## Lifecycle Events

To track the state of a reload, you may pass Inertia-style lifecycle callbacks to the `reload` method:

```vue
<script setup>
import { ref } from 'vue'

const loading = ref(false)

function reloadWithEvents(reload) {
    reload({
        only: ['permissions'],
        onStart: () => {
            loading.value = true
        },
        onSuccess: (props) => {
            console.log('Reload successful', props)
        },
        onError: (error) => {
            console.error('Reload failed', error)
        },
        onFinish: () => {
            loading.value = false
        },
    })
}
</script>

<template>
    <Modal #default="{ reload }">
        <v-btn :loading @click="reloadWithEvents(reload)">
            Reload permissions
        </v-btn>
    </Modal>
</template>
```

The `reload` method accepts the following lifecycle callbacks:

- `onStart`: Called when the reload request starts.
- `onSuccess`: Called when the reload succeeds. It receives the modal's props after the reload.
- `onError`: Called when the reload fails. It receives the error.
- `onFinish`: Called once the reload completes, after it succeeded or failed.

The `reload` method also returns a promise, which resolves once the reload has finished.

Alternatively, you may use the `ref` attribute to get a reference to the modal component and call its `reload` method:

```vue
<script setup>
import { ref } from 'vue'

const modalRef = ref(null)

function reloadPermissions() {
    modalRef.value.reload({ only: ['permissions'] })
}
</script>

<template>
    <Modal ref="modalRef">
        <!-- ... -->
    </Modal>
</template>
```

A child component of the modal may call the `reload` method of the [`useModal`](modal-props.md#accessing-props-using-usemodal) function as well.

## Reloading the Stack

To refresh the page beneath and every open modal, such as after a save that several of them show, call the `reloadAll` function of `useModalStack`:

```js
import { useModalStack } from '@inertia-vuetify/modal'

const { reloadAll } = useModalStack()

reloadAll()
```

Each modal reloads its own URL. The page beneath reloads once after them, unless the user left it meanwhile. Local and component modals have no URL to reload, so they stay as they are. Like Inertia's `router.reload`, the function returns without waiting for the requests.

The `only` and `except` options apply to the page and to each modal:

```js
reloadAll({ only: ['appointments'] })
```

To refresh the stack whenever a modal closes, see [`reload-on-close`](configuration.md#reload-on-close).

### Closing Unavailable Modals

An error during a reload shows Inertia's usual error page by default. To close a modal whose record no longer exists instead, pass the HTTP statuses to close on:

```js
reloadAll({ closeOnError: [404] })
```

A modal that gets one of them closes with the `error` [close reason](close-modal.md#close-reasons). The modals on top of it stay open, and no error page shows for that response. The page beneath keeps its usual error handling. The `reload` method of a modal takes the same option.

> **Warning:** The modal closes even with unsaved changes, as before-close callbacks can't cancel it. Only pass statuses that make the modal unusable. A 401 or 403 means that the user may not see the record, not that it's gone.

## Polling

To reload a modal's props on an interval, such as the status of an export, you may use the `poll` method of the `useModal` function. It takes the interval in milliseconds and the same options as `reload`, and returns an object with `start` and `stop` functions:

```vue
<script setup>
import { useModal } from '@inertia-vuetify/modal'

defineProps(['export'])

const modal = useModal()

modal.poll(2000, { only: ['export'] })
</script>
```

Polling stops once the modal closes. To start polling later, such as from a button, pass `autoStart: false` as the third argument and call `start` yourself:

```js
const { start, stop } = modal.poll(2000, { only: ['export'] }, { autoStart: false })
```

A poll goes on while the browser tab is in the background. To pause it there, pass `background: 'pause'`:

```js
modal.poll(2000, { only: ['export'] }, { background: 'pause' })
```

A paused poll makes the reload it skipped as soon as the tab shows again, and goes on with its interval from there.

## Example With Nested / Stacked Modal

The `reload` function also helps with [nested modals](nested-stacked-modals.md). For example, you may reload the parent modal once the child modal closes:

```vue
<script setup>
import { ref } from 'vue'

defineProps(['roles'])

const roleId = ref(null)
</script>

<template>
    <Modal #default="{ reload }">
        <v-select v-model="roleId" label="Role" :items="roles" item-title="name" item-value="id" />

        <ModalBtn href="/roles/create" @close="reload({ only: ['roles'] })">
            Add Role
        </ModalBtn>
    </Modal>
</template>
```

In this example, the child modal creates a new role. Once it closes, the parent modal reloads its `roles` prop, so the new role appears in the select.

The [`reload-on-close`](configuration.md#reload-on-close) prop does the same without a `close` handler. It reloads the parent modal when the user closes the child modal, but not when the server closes it with `closeModal`:

```vue
<template>
    <ModalBtn href="/roles/create" :reload-on-close="{ only: ['roles'] }">
        Add Role
    </ModalBtn>
</template>
```
