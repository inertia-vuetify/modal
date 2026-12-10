# Load When Visible

Like regular Inertia pages, a modal may have optional props, which the server only evaluates and sends once the modal asks for them. Combined with the `WhenVisible` component, a prop loads once an element scrolls into view.

## Make a Prop Optional

To make a prop optional, call Inertia's `optional` method and pass a callback that returns the data:

```php
use Inertia\Inertia;

// $invoice is the Invoice model of the route...

return Inertia::modal('Invoices/Show', [
    'invoice' => $invoice,
    'customer' => Inertia::optional(fn () => $invoice->customer),
]);
```

## `WhenVisible` Component

To load a prop once part of your modal scrolls into view, you may use the `WhenVisible` component. It works the same as Inertia's [built-in component](https://inertiajs.com/docs/v3/data-props/load-when-visible), but reloads the modal's props from the modal's URL, so import it from this package instead of Inertia. Outside a modal, the package's `WhenVisible` is Inertia's own:

```vue
<script setup>
import { WhenVisible } from '@inertiajs/vue3' // [!code --]
import { Modal, WhenVisible } from '@inertia-vuetify/modal' // [!code ++]
import { ref } from 'vue'

defineProps({
    invoice: Object,
    customer: Object,
})

const activeTab = ref('invoice')
</script>

<template>
    <Modal :title="`Invoice ${invoice.id}`">
        <!-- Tabs for switching between Invoice and Customer details -->

        <div v-show="activeTab === 'customer'">
            <WhenVisible data="customer">
                <template #fallback>
                    <v-progress-linear indeterminate />
                </template>

                <CustomerDetails :customer="customer" />
            </WhenVisible>
        </div>
    </Modal>
</template>
```

See Inertia's [Load When Visible](https://inertiajs.com/docs/v3/data-props/load-when-visible) documentation for more on the `WhenVisible` component.
