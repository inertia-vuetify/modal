# Event Bus

Sometimes a modal needs to tell the page that opened it about something, such as a record it created. To send an event to that page, you may use the `emit` slot prop of the `Modal` component. Like [emitting events in Vue](https://vuejs.org/guide/components/events), it takes an event name and a payload:

```vue
<template>
    <Modal #default="{ emit }">
        <v-btn @click="emit('increaseBy', 1)">
            Increase by 1
        </v-btn>
    </Modal>
</template>
```

Alternatively, you may use the `ref` attribute to get a reference to the modal component and call its `emit` method:

```vue
<script setup>
import { ref } from 'vue'

const modalRef = ref(null)

function increaseBy(amount) {
    modalRef.value.emit('increaseBy', amount)
}
</script>

<template>
    <Modal ref="modalRef">
        <!-- ... -->
    </Modal>
</template>
```

A child component of the modal may emit events with the `emit` method of the [`useModal`](modal-props.md#accessing-props-using-usemodal) function as well.

## Listening to Events

The page that opened the modal listens to its events on the `ModalLink` or `ModalBtn` component:

```vue
<template>
    <ModalLink href="/counter" @increase-by="handleIncrease">
        Open Counter
    </ModalLink>
</template>
```

The package matches event names in kebab case, so `emit('increaseBy')` reaches both an `increaseBy` and an `increase-by` listener. Listeners named like a standard DOM event, such as `@change`, stay on the link's element and don't receive modal events, so give your modal events other names.

To add listeners to a modal you [open programmatically](basic-usage.md#programmatic-usage), pass them in the `listeners` option:

```js
visitModal('/counter', {
    listeners: {
        increaseBy(amount) {
            console.log(`Increase by ${amount}`)
        },
    },
})
```

You may also add a listener to the modal instance that `visitModal` resolves to. The `on` method returns a function that removes the listener again:

```js
const modal = await visitModal('/counter')

const stopListening = modal.on('increaseBy', (amount) => console.log(amount))
```

The package removes the listeners of a modal once it has closed and left the screen.

## Nested / Stacked Modals

To communicate between nested modals, see [Nested / Stacked Modals](nested-stacked-modals.md#communicating-between-modals).
