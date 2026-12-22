# Local Modals

Instead of opening a modal from a URL, you may put the modal content directly in the page. This suits a modal that only one page needs, such as a confirmation dialog, and saves a request to the server.

To declare a local modal, add the `Modal` component to your page with a unique `name` prop, and place the content inside it. To open it, set the `href` of a `ModalLink` or `ModalBtn` to the modal's name, prefixed with a `#`:

```vue
<template>
    <!-- ... -->

    <ModalBtn href="#confirm-action">
        Perform Action
    </ModalBtn>

    <Modal name="confirm-action" title="Perform the action?">
        <!-- ... -->
    </Modal>
</template>
```

The `visitModal` function opens a local modal the same way:

```js
visitModal('#confirm-action')
```

The page must render the `Modal` component before you open it. Opening a name that no rendered `Modal` declares rejects the promise that `visitModal` returns.

Local modals live in the same stack as the modals you open from a URL. They stack on other modals, accept the same [configuration](configuration.md) props, run [before-close callbacks](close-modal.md#before-close), and may [replace](nested-stacked-modals.md#replacing-a-modal) the top modal. The [`useModal`](modal-props.md#accessing-props-using-usemodal) function works inside them as well, so a child component may close the local modal it's rendered in. The component that declares the `Modal` sits outside the local modal, so `useModal` doesn't return it there. Use the slot props or a ref in that component instead. Local modals have no URL, so the `navigate` option doesn't apply to them.

## Passing Props to Local Modals

To pass props to a local modal, you may use the `props` option of the `visitModal` function. The modal's slot receives them:

```vue
<script setup>
import { Modal, visitModal } from '@inertia-vuetify/modal'

function openConfirmModal() {
    visitModal('#confirm-action', {
        props: {
            message: 'Are you sure you want to delete this item?',
            itemId: 123,
        },
    })
}
</script>

<template>
    <v-btn @click="openConfirmModal">Delete Item</v-btn>

    <Modal name="confirm-action" v-slot="{ message, itemId }">
        <p class="mb-4">{{ message }}</p>
        <v-btn color="error" @click="deleteItem(itemId)">Confirm</v-btn>
    </Modal>
</template>
```

Props make a local modal reusable, such as one confirmation modal for every item on the page, and pass data to it without a request to the server.

## Keeping a Local Modal Mounted

A local modal renders its content when it opens, and removes it once it closes. Its state goes with it, such as the filters a user typed or a draft they started. To keep that state between opens, you may add the `keep-mounted` prop. The content then stays mounted while the modal is closed, and the modal opens again with everything as the user left it:

```vue
<template>
    <ModalBtn href="#filters">Filters</ModalBtn>

    <Modal name="filters" keep-mounted v-slot="{ close }">
        <v-text-field v-model="search" label="Search" type="search" />
        <v-btn @click="close">Done</v-btn>
    </Modal>
</template>
```

While it's closed, the dialog stays in the page as an inactive Vuetify overlay with `aria-hidden="true"`. The modal leaves the stack like any other modal, and opens again as the same modal, with the same `id`. Each open gets the `props` and `config` of the new visit, and its own [`closed`](close-modal.md#closing-with-a-result) promise. The enter and leave animation stays the one of the first open: a kept modal that opens again as a slideover gets the slideover layout, but doesn't slide in from its edge. Opening a kept modal that's already open does nothing.

The listeners and before-close callbacks of a visit only last for that visit, while the ones the content registers, such as a [guard](close-modal.md#unsaved-changes), stay as long as the content is mounted. The content unmounts with the component that declares the modal, such as when the user leaves the page.
