# Modal Layout

The `Modal` component renders your page in a Vuetify card. This page covers the parts of that card, and how to keep a header and footer in view while the body scrolls.

## Header and Footer

By default, the whole card of a modal scrolls once its content is taller than the screen, so a long form pushes its buttons out of view. To keep the header and the buttons in view, set the [`scroll`](configuration.md#scroll) prop to `inside` and pass the content of the header and footer separately, in the `header` and `footer` slots. Only the body between the header and footer then scrolls, with a `v-divider` on either side of it:

```vue
<script setup>
import { Modal } from '@inertia-vuetify/modal'
</script>

<template>
    <Modal title="Edit Profile" description="Change your contact details." scroll="inside">
        <v-form id="profile-form" @submit.prevent="submit">
            <!-- Many form fields -->
        </v-form>

        <template #footer="{ close }">
            <v-btn variant="text" @click="close">Cancel</v-btn>
            <v-btn type="submit" form="profile-form" color="primary">Save</v-btn>
        </template>
    </Modal>
</template>
```

The footer sits outside the form, so the example gives the form an `id` and points the submit button to it with the `form` attribute.

The `header` and `footer` slots receive the same props as the default slot. The header is a `v-card-item`, with the close button at its end, and the footer is a `v-card-actions`. The `title` and `description` props render in the same header, above the `header` slot, which may hold the [`ModalTitle` and `ModalDescription`](basic-usage.md#title-and-description) components or any other content:

```vue
<template>
    <Modal scroll="inside">
        <template #header>
            <ModalTitle>Edit Profile <v-chip size="small">Draft</v-chip></ModalTitle>
            <ModalDescription>Change your contact details.</ModalDescription>
        </template>

        <!-- ... -->
    </Modal>
</template>
```

The body renders in a `v-card-text`. A modal without a title, a description, and a `header` slot has no header, and its close button floats in the top corner of the card.

Slideovers scroll inside by default, so their header and footer stay in view without the `scroll` prop. You may also use the header and footer with `scroll` set to `outside`, such as for their look alone. The `ModalHeader` and `ModalFooter` components render the same card parts anywhere in the default slot, but they scroll along with the body:

```vue
<script setup>
import { Modal, ModalFooter } from '@inertia-vuetify/modal'
</script>

<template>
    <Modal v-slot="{ close }">
        <!-- ... -->

        <ModalFooter>
            <v-btn @click="close">Done</v-btn>
        </ModalFooter>
    </Modal>
</template>
```

## Fullscreen Modals and Sheets

A [`fullscreen`](configuration.md#fullscreen) modal works well with a header and footer and `scroll="inside"`, so both stay at the edges of the screen. A [bottom sheet](configuration.md#sheet-below) always scrolls its body between its header and footer.
