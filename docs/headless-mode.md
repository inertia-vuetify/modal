# Headless Mode

The package comes with a `Modal` component that renders with Vuetify, but you may also build your own UI with the `HeadlessModal` component of the original package. It gives you the modal's state and methods, and leaves the markup and styling to you. The `Modal` component is built on it.

## `HeadlessModal` Component

The `HeadlessModal` component provides the following slot props:

| Prop | Description |
| --- | --- |
| `afterEnter` | Function to call once your enter transition has finished, which emits the `after-enter` event |
| `afterLeave` | Function to call once your leave transition has finished, which removes the modal from the stack |
| `close` | Function to [close](close-modal.md) the modal |
| `config` | The [configuration](configuration.md) of the modal |
| `descriptionId` | The ID for the element that describes the dialog, as described in [Title and Description](#title-and-description) |
| `emit` | Function to [emit an event](event-bus.md) |
| `getChildModal` | Function to get the modal on top of this one |
| `getParentModal` | Function to get the modal beneath this one |
| `id` | The modal's unique ID |
| `index` | The modal's position in the stack |
| `isOpen` | Whether the modal is open |
| `loading` | Whether an [instant modal](prefetching.md#instant-modals) is still waiting for its page, as described in [Loading State](#loading-state) |
| `modalContext` | The object the [`useModal`](modal-props.md#accessing-props-using-usemodal) function returns |
| `onTopOfStack` | Whether the modal is the top modal |
| `props` | The modal's own props |
| `reload` | Function to [reload](reload-props.md) the modal's props |
| `resolve` | Function to close the modal with a [result](close-modal.md#closing-with-a-result) for the code that opened it |
| `setOpen` | Function to toggle the modal's open state |
| `shouldRender` | Whether the modal should render its content, which stays `true` until it has left the stack |
| `titleId` | The ID for the element that names the dialog |

Each of the modal's props is also a slot prop of its own, such as `title`, unless it shares its name with one of the slot props above. The `id` slot prop, for example, is always the modal's ID, so read a prop named `id` from `props.id` instead. The following example receives every slot prop:

```vue
<script setup>
import { HeadlessModal } from '@inertia-vuetify/modal'
import { ref } from 'vue'

const modal = ref(null)

function closeModal() {
    modal.value.close()
}
</script>

<template>
    <HeadlessModal
        ref="modal"
        v-slot="{
            afterEnter,
            afterLeave,
            close,
            config,
            descriptionId,
            emit,
            getChildModal,
            getParentModal,
            id,
            index,
            isOpen,
            loading,
            modalContext,
            onTopOfStack,
            props,
            reload,
            resolve,
            setOpen,
            shouldRender,
            titleId,
        }"
    >
        <!-- Your custom modal here -->
    </HeadlessModal>
</template>
```

You may also call the methods through a ref, as the `closeModal` function in the example does.

## Building Your Own UI

The `HeadlessModal` component keeps the modal in the stack, and the [`useModal`](modal-props.md#accessing-props-using-usemodal) function works in everything it renders. It renders no dialog and adds no behavior to the page, though. Your UI renders the dialog and its backdrop, moves focus into it, locks the page's scroll, and closes the modal on the `Esc` key and on outside clicks.

Only the top modal should respond to the `Esc` key and outside clicks, which `onTopOfStack` tells you, and only as far as the `closeExplicitly`, `closeOnEscape`, and `closeOnClickOutside` options of `config` allow. Pass the matching [close reason](close-modal.md#close-reasons) to `close`, such as `close('escape')`, so [before-close callbacks](close-modal.md#before-close) know why the modal closes. To let listeners know that your UI kept the modal open, you may emit the `close-prevented` event of [Prevented Closes](close-modal.md#prevented-closes), such as `emit('close-prevented', { reason: 'escape', preventedBy: 'closeOnEscape' })`.

The `initialFocus` and `finalFocus` options of `config` hold the [elements to focus](configuration.md#initial-focus) once the modal opens and closes, as a selector or an element, or `null`.

Once your UI has played its enter transition, call `afterEnter`, so listeners of the `after-enter` event know the modal is in place. Without a call to `afterEnter`, the event never fires.

Once the modal closes, `isOpen` turns `false`, so your UI may play its leave transition. The modal keeps rendering until you call `afterLeave`, once the transition has finished. The modal then leaves the stack, and `shouldRender` turns `false`.

### Title and Description

Give your dialog element the role from `config.role`, and point its `aria-labelledby` and `aria-describedby` attributes to the `titleId` and `descriptionId` slot props, so screen readers announce the title and description. The `ModalTitle` and `ModalDescription` components render with these IDs, or you may give them to your own elements:

```vue
<script setup>
import { HeadlessModal, ModalDescription, ModalTitle } from '@inertia-vuetify/modal'
</script>

<template>
    <HeadlessModal v-slot="{ config, descriptionId, titleId }">
        <div :role="config.role" aria-modal="true" :aria-labelledby="titleId" :aria-describedby="descriptionId">
            <ModalTitle>Edit User</ModalTitle>
            <ModalDescription>Change the name and email address of the user.</ModalDescription>
        </div>
    </HeadlessModal>
</template>
```

### Loading State

An [instant modal](prefetching.md#instant-modals) opens before its page arrives, and renders the loading component until then. The built-in loading component renders the `Modal` component. To show your own UI instead, pass a component whose root is a `HeadlessModal` to the `loading` option of the [configuration](configuration.md#loading-panel). Its `loading` slot prop is `true`, so the component may render the same dialog as your other modals with a skeleton inside:

```vue
<!-- MyLoadingModal.vue -->
<script setup>
import { HeadlessModal } from '@inertia-vuetify/modal'
import MyDialog from './MyDialog.vue'
</script>

<template>
    <HeadlessModal v-slot="modal">
        <MyDialog :modal="modal">
            <v-progress-linear v-if="modal.loading" indeterminate />
        </MyDialog>
    </HeadlessModal>
</template>
```

Once the page arrives, the page's own component takes over the same modal, with `loading` set to `false`. The modal keeps its `id`, so a dialog that only plays its entrance once per modal doesn't play it again.

### Kept Local Modals

A [local modal](local-modals.md#keeping-a-local-modal-mounted) with the `keep-mounted` prop keeps rendering its slot while it's closed, with `isOpen` and `shouldRender` set to `false`. Your UI then hides its dialog, so its content stays out of the tab order and away from screen readers until the modal opens again.
