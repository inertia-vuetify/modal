# Basic Usage

As described in the [introduction](introduction.md), the package has two main components: `Modal` and `ModalLink`. This page covers both components, the `ModalBtn` component, and how to open a modal from your own code.

To use the components, import them into your page:

```vue
<script setup>
import { Modal, ModalLink } from '@inertia-vuetify/modal'
</script>
```

You may also register the components globally from the `withApp` function in your `app.js` file:

```js
import { Modal, ModalBtn, ModalLink, withModal } from '@inertia-vuetify/modal'

createInertiaApp({
    withApp(app, options) {
        app.use(createVuetify())
        withModal(app, options)

        app.component('Modal', Modal)
        app.component('ModalBtn', ModalBtn)
        app.component('ModalLink', ModalLink)
    },
})
```

## `Modal` Component

The `Modal` component wraps the content of the modal in a Vuetify `v-dialog` with a `v-card`. You may place any content inside it, such as forms, tables, or other components:

```vue
<template>
    <Modal>
        <h2 class="text-headline-small mb-4">Create User</h2>
        <v-form>
            <!-- Form fields -->
        </v-form>
    </Modal>
</template>
```

### `Modal` Events

The `Modal` component emits several events that you may listen to:

- `after-enter`: Triggered once the modal has finished its enter animation.
- `after-leave`: Triggered after the modal has been removed from the DOM.
- `blur`: Triggered when the modal loses focus because another modal opened on top of it.
- `close`: Triggered when the modal closes. It receives the `reason` and the `result` the modal closed with, as described in [Closing With a Result](close-modal.md#closing-with-a-result).
- `close-prevented`: Triggered when the `Esc` key, a click outside, or a swipe didn't close the modal. See [Prevented Closes](close-modal.md#prevented-closes).
- `focus`: Triggered when the modal gains focus because the modal on top of it closed.
- `success`: Triggered when the modal has been fetched and opened.

```vue
<template>
    <Modal @close="doSomething">
        <!-- ... -->
    </Modal>
</template>
```

### Customizing the Modal

You may add props to the `Modal` component to customize its behavior and style, such as `slideover` to open the page as a slideover. See [Configuration](configuration.md) for all available props, and [Styling](styling.md) for the `dialog-props` and `card-props` props, which pass props to the `v-dialog` and the `v-card`.

To keep a header and footer in view while the body scrolls, see [Modal Layout](modal-layout.md).

### Title and Description

Screen readers announce a dialog by its name and description. You may pass a `title` and a `description` to the `Modal` component, which renders them in a header at the top of the card, as a `v-card-title` and a `v-card-subtitle`:

```vue
<template>
    <Modal title="Edit User" description="Change the name and email address of the user.">
        <v-form>
            <!-- Form fields -->
        </v-form>
    </Modal>
</template>
```

The `aria-labelledby` and `aria-describedby` attributes of the dialog point to the title and description, so screen readers announce them once the modal opens.

To render the title and description yourself, such as with a chip next to the title, you may use the `ModalTitle` and `ModalDescription` components. They may sit anywhere in the modal, and they name and describe the dialog the same way:

```vue
<script setup>
import { Modal, ModalDescription, ModalTitle } from '@inertia-vuetify/modal'
</script>

<template>
    <Modal>
        <ModalTitle>Edit User <v-chip size="small">Admin</v-chip></ModalTitle>
        <ModalDescription>Change the name and email address of the user.</ModalDescription>
        <!-- ... -->
    </Modal>
</template>
```

`ModalTitle` renders a `v-card-title`, and `ModalDescription` renders a `v-card-subtitle`. You may pass classes and other attributes to both. Each modal has one title and one description.

## `ModalLink` Component

The `ModalLink` component works like Inertia's [built-in `Link` component](https://inertiajs.com/links), but opens the linked route in a modal. It renders an `<a>` element with the given `href`:

```vue
<template>
    <ModalLink href="/users/create">
        Create User
    </ModalLink>
</template>
```

A click with a modifier key or the middle mouse button leaves a `ModalLink` to the browser, like a regular link, so Cmd-click and Ctrl-click open its URL in a new tab. The new tab loads the URL as a [direct visit](base-route-url.md#direct-visits), so the modal opens there over its base page. A link with a `target` other than `_self` opens its URL as well. A `ModalLink` [rendered as a button](#custom-tag), one with a `method` other than `GET`, and one that opens a [local modal](local-modals.md) have no URL the browser may open, so they open the modal on a modifier click too.

### Method and Data

The `method` prop sets the HTTP method of the modal request, which is `get` by default. With the `data` prop, you may pass additional data to the backend:

```vue
<template>
    <ModalLink
        href="/users/create"
        method="post"
        :data="{ default_name: 'John Doe' }"
    >
        Create User
    </ModalLink>
</template>
```

### Headers

To send additional headers with the modal request, you may use the `headers` prop:

```vue
<template>
    <ModalLink href="/users/create" :headers="{ 'X-Header': 'Value' }">
        Create User
    </ModalLink>
</template>
```

### Custom Tag

The `as` prop changes the tag that `ModalLink` renders, such as a button instead of an anchor tag:

```vue
<template>
    <ModalLink href="/users/create" as="button">
        Create User
    </ModalLink>
</template>
```

You may also pass a component to the `as` prop, such as a Vuetify list item. The props that `ModalLink` doesn't know go to that component:

```vue
<script setup>
import { ModalLink } from '@inertia-vuetify/modal'
import { VListItem } from 'vuetify/components/VList'
</script>

<template>
    <v-list>
        <ModalLink
            :as="VListItem"
            href="/users/1/edit"
            title="Wade Warren"
            subtitle="Admin"
            prepend-icon="mdi-account-circle"
        />
    </v-list>
</template>
```

For a Vuetify button, use the [`ModalBtn`](#modalbtn-component) component.

### Loading State

To show a loading state while the modal request runs, you may use the `loading` slot prop of the `ModalLink` component:

```vue
<template>
    <ModalLink href="/users/create" #default="{ loading }">
        {{ loading ? 'Loading...' : 'Create User' }}
    </ModalLink>
</template>
```

### `ModalLink` Events

You may also listen to the events of the `ModalLink` component. The `start` and `success` events fire when the modal request starts and once the modal opens:

```vue
<script setup>
import { ref } from 'vue'

const loading = ref(false)
</script>

<template>
    <ModalLink href="/users/create" @start="loading = true" @success="loading = false">
        <!-- ... -->
    </ModalLink>
</template>
```

The `error` event fires when the modal request fails, or when the server redirects it to a page that isn't a modal:

```vue
<template>
    <ModalLink href="/users/create" @error="errorToast('Whoops! Something went wrong.')">
        <!-- ... -->
    </ModalLink>
</template>
```

The `after-enter` event fires once the modal has finished its enter animation, the `close` event fires when the modal closes, and the `after-leave` event fires after the modal has been removed from the DOM. The `close` event receives the `reason` and the `result` the modal closed with, so a modal may [hand a value back](close-modal.md#closing-with-a-result) to the page or the modal that opened it. The `close-prevented` event fires when the `Esc` key, a click outside, or a swipe didn't close the modal, as described in [Prevented Closes](close-modal.md#prevented-closes):

```vue
<template>
    <ModalLink href="/reports/sales" @after-enter="drawChart">
        <!-- ... -->
    </ModalLink>
</template>
```

> [!WARNING] ModalLink Events and Browser Navigation
> A modal that the Forward button reopens, or that a direct visit opened, isn't linked to a `ModalLink`. Such a modal doesn't trigger the `after-enter`, `close`, and `after-leave` events of the link that first opened it.

### Customizing

Like the `Modal` component, the `ModalLink` component accepts props to customize the behavior and style of the modal it opens. See [Configuration](configuration.md) for all available props.

To load a modal before the user clicks its link, or to open it at once with a loading panel, see [Prefetching and Instant Modals](prefetching.md).

## `ModalBtn` Component

The `ModalBtn` component is a `ModalLink` that renders a Vuetify `v-btn`. It accepts every prop and event of `ModalLink` except `as`, and every prop of `v-btn`, and shows the button's `loading` state while the modal request runs:

```vue
<script setup>
import { ModalBtn } from '@inertia-vuetify/modal'
</script>

<template>
    <ModalBtn href="/users/create" color="primary" prepend-icon="mdi-plus">
        Create User
    </ModalBtn>

    <ModalBtn href="/settings" slideover variant="text" icon="mdi-cog" aria-label="Settings" />
</template>
```

The button's `text` and `icon` props work without a slot. The `default`, `prepend`, `append`, and `loader` slots of `v-btn` receive the `loading` state, like the slot of `ModalLink`. The `position`, `max-width`, and `replace` props exist on both components. They apply to the modal, not to the button, so use a class or a style to position or size the button itself. The button is a link to its `href`, so a click with a modifier key opens the URL in a new tab.

## Programmatic Usage

Instead of using the `ModalLink` component, you may open a modal from your own code with the `visitModal` function:

```vue
<script setup>
import { visitModal } from '@inertia-vuetify/modal'

function createUserModal() {
    visitModal('/users/create')
}
</script>

<template>
    <v-btn @click="createUserModal">Create User</v-btn>
</template>
```

To open a [local modal](local-modals.md), prefix its name with a `#`:

```js
visitModal('#confirm-action')
```

The `visitModal` function also opens components, accepts options for the visit, and resolves to the modal it opens. See [Programmatic Usage](programmatic-usage.md) for these and for the modal stack.
