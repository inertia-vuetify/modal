# Confirm and Alert Dialogs

The package ships two functions that ask the user something in a dialog. The `confirm` function returns a promise that resolves to `true` or `false`, and the `alert` function returns a promise that resolves once the user dismisses it. The dialog is a Vuetify card with `v-btn` buttons, follows your [theme](styling.md), and opens on top of any open modals. Unlike the browser's own `window.confirm`, it doesn't block the page while it waits.

## Confirm

Import the `confirm` function from the package and await it. It resolves to `true` once the user clicks the confirm button, and to `false` once they click the cancel button, press the `Esc` key, or click outside the dialog:

```vue
<script setup>
import { router } from '@inertiajs/vue3'
import { confirm } from '@inertia-vuetify/modal'

const props = defineProps({ user: Object })

async function deleteUser() {
    if (await confirm(`Delete ${props.user.name}?`)) {
        router.delete(`/users/${props.user.id}`)
    }
}
</script>

<template>
    <v-btn color="error" @click="deleteUser">Delete</v-btn>
</template>
```

Inside a file that imports it, the package's `confirm` function takes the place of the browser's global `confirm`. You may call it from anywhere in the browser, such as a store or a composable, once the app is set up with [`withModal`](installation.md#inertiajs-configuration).

### Options

A string becomes the title of the dialog. To add a description, change the texts of the buttons, or give the confirm button the error color for an action that destroys something, pass an object instead:

```js
const confirmed = await confirm({
    title: 'Delete Wade Warren?',
    description: "This permanently deletes the user and their posts. You can't undo this.",
    confirmText: 'Delete',
    cancelText: 'Keep',
    variant: 'destructive',
})
```

| Option | Description |
| --- | --- |
| `title` | The question, which names the dialog for screen readers. |
| `description` | More about what happens, beneath the title. |
| `confirmText` | The text of the confirm button. Defaults to `Confirm`. |
| `cancelText` | The text of the cancel button. Defaults to `Cancel`. |
| `variant` | `default` for a button in the `primary` color, or `destructive` for one in the `error` color. |

## Alert

The `alert` function tells the user something, and resolves once they dismiss the dialog with its button, the `Esc` key, or a click outside. It takes a title, or an object with the same options as `confirm`, except that the text of its only button is the `okText` option, which defaults to `OK`:

```js
import { alert } from '@inertia-vuetify/modal'

await alert({
    title: 'Export started',
    description: "We'll email you once the export is ready.",
})
```

## Confirming Before a Modal Opens

To ask before a modal opens, await the `confirm` function and open the modal with the [`visitModal`](programmatic-usage.md) function once the user confirms:

```vue
<script setup>
import { confirm, visitModal } from '@inertia-vuetify/modal'

async function startImport() {
    if (await confirm('Start a new import?')) {
        visitModal('/imports/create')
    }
}
</script>

<template>
    <v-btn @click="startImport">New Import</v-btn>
</template>
```

For a link, the `confirm` prop of the `ModalLink` and `ModalBtn` components does the same. It takes the title, or the [options](#options) of the `confirm` function:

```vue
<ModalBtn href="/imports/create" confirm="Start a new import?">New Import</ModalBtn>
```

## Unsaved Changes

A [guard](close-modal.md#unsaved-changes) for unsaved changes asks with the same dialog, with the message of the guard as its title. After the user goes Back, the address bar already shows the previous page while the dialog asks, and returns to the modal's URL once the user stays. To ask with the browser's own dialog instead, or with a dialog of your own, set the `confirm` option of the [configuration](configuration.md#confirming-unsaved-changes):

```js
putConfig('confirm', (message) => window.confirm(message))
```

A reload, or closing the tab, always asks with the browser's own dialog, as browsers allow no other.

## Button Texts

The default texts of the buttons come from the configuration, so you may translate them once, such as in your `app.js` file:

```js
putConfig('confirmText', 'Bevestigen')
putConfig('cancelText', 'Annuleren')
putConfig('okText', 'Oké')
```

The options of a single dialog take precedence over the configuration.

## Look and Behavior

The dialog is a modal with the `alertdialog` [role](configuration.md#role), named and described by its title and description, and without a close button. Focus starts on the cancel button of a confirm dialog, the safe choice, and on the only button of an alert.

It always opens as a modal of the `lg` width, never as a slideover, a fullscreen modal, or a sheet. The `Esc` key and outside clicks always close it, whatever the configuration says. It takes the other options from the [configuration](configuration.md) of modals, such as the position and the part classes, and the [Vuetify defaults](styling.md#vuetify-defaults) of your modals.

To replace the dialog of both functions, set the `alertDialog` option of the [configuration](configuration.md#default-configuration) to a component with a `Modal` at its root. It receives the `title`, `description`, `actionText`, `cancelText` (confirm only), and `variant` props, and calls `resolve(true)` once the user confirms:

```js
putConfig('alertDialog', MyAlertDialog)
```

To show something else, such as a form or a list, open a component of your own with the `visitModal` function, as described in [Opening a Component](programmatic-usage.md#opening-a-component). The `confirm` and `alert` functions open their dialog in the same way, and resolve with the [result](close-modal.md#closing-with-a-result) it closes with.

## Testing

In browser tests, the dialog is a modal in the stack like any other, so the [selectors](testing.md#browser-testing) of a modal find it. Its confirm button has the `im-alert-dialog-action` class, and its cancel button the `im-alert-dialog-cancel` class:

```php
it('keeps the user when the confirmation is cancelled', function () {
    $dialog = '.v-overlay[data-inertiaui-modal-index="0"]';

    visit('/users')
        ->click('Delete')
        ->assertPresent($dialog.' [data-inertiaui-modal-entered="true"]')
        ->assertSeeIn($dialog, 'Delete Wade Warren?')
        ->click($dialog.' .im-alert-dialog-cancel')
        ->assertNotPresent($dialog)
        ->assertSee('Wade Warren');
});
```

A dialog that a guard opens above a modal has the next position in the stack, such as `data-inertiaui-modal-index="1"` above the first modal.
