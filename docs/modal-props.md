# Modal Props

Modals receive props like regular Inertia pages. For example, a route may return a modal for editing a user:

```php
return Inertia::modal('Users/Edit', [
    'roles' => Role::pluck('name', 'id'),
    'user' => $user,
]);
```

The modal component then receives these props:

```vue
<script setup>
defineProps({ roles: Object, user: Object })
</script>

<template>
    <Modal :title="`Edit User ${user.name}`">
        <v-form>
            <!-- ... -->
        </v-form>
    </Modal>
</template>
```

`Inertia::modal` accepts everything `Inertia::render` accepts, such as `Arrayable` props, a class that implements `ProvidesInertiaProperties`, and an enum as the component name. Shared data from your `HandleInertiaRequests` middleware reaches the modal as well.

Inside a modal, Inertia's `usePage` function, and `$page` in templates, return the page beneath the modals, not the modal itself. Read the modal's props from the component's props or from the `useModal` function instead.

## Accessing Props Using `useModal`

Instead of receiving the props from the modal component, a child component of the modal may read them with the `useModal` function:

```vue
<script setup>
import { useModal } from '@inertia-vuetify/modal'

const { props } = useModal()
</script>

<template>
    <p>User Status: {{ props.user.status }}</p>
</template>
```

The `useModal` function works in every modal, including [local modals](local-modals.md), and in every component the modal renders. Outside a modal, it returns `null`. Besides `props`, the object it returns holds the modal's state and methods:

| Property | Description |
| --- | --- |
| `id` | The modal's unique ID |
| `name` | The name of a [local modal](local-modals.md), or `null` |
| `titleId` | The ID of the modal's [title](basic-usage.md#title-and-description), which names the dialog |
| `descriptionId` | The ID of the modal's description, which describes the dialog |
| `props` | The modal's props |
| `config` | The [configuration](configuration.md) of the modal |
| `index` | The modal's position in the stack |
| `isOpen` | Whether the modal is open |
| `onTopOfStack` | Whether the modal is the top modal |
| `shouldRender` | Whether the modal still renders, which stays `true` until it has left the stack |
| `loading` | Whether an [instant modal](prefetching.md#instant-modals) is still waiting for its page |
| `closed` | A promise that resolves once the modal closes, with the `reason` and the [result](close-modal.md#closing-with-a-result) it closed with |
| `close` | Function to [close](close-modal.md) the modal |
| `resolve` | Function to close the modal with a [result](close-modal.md#closing-with-a-result) for the code that opened it |
| `closeOnSuccess` | Function that returns options for a form submission that [close the modal](close-modal.md#closing-from-the-form) once it succeeds |
| `onBeforeClose` | Function to register a [before-close callback](close-modal.md#before-close) |
| `guard` | Function to protect [unsaved changes](close-modal.md#unsaved-changes) from closing the modal, leaving the page, and reloading |
| `emit` | Function to [emit an event](event-bus.md) to the page that opened the modal |
| `on` | Function to listen to an event |
| `off` | Function to stop listening to an event |
| `reload` | Function to [reload](reload-props.md) the modal's props |
| `poll` | Function to [poll](reload-props.md#polling) the modal's props |
| `getParentModal` | Function to get the modal beneath this one |
| `getChildModal` | Function to get the modal on top of this one |

The `props`, `config`, `index`, `isOpen`, `onTopOfStack`, `shouldRender`, and `loading` properties are computed refs, so they stay up to date, even after you destructure them. Read their `value` in your script, such as `modal.isOpen.value`. A template unwraps a ref you destructured, like `props` in the example above, but not a ref you read from the object. The `id`, `name`, `titleId`, and `descriptionId` properties are plain values.

The modal instance that [`visitModal`](programmatic-usage.md#the-modal-instance) resolves to has the same properties and methods. Its state values are plain values instead of computed refs.
