# Deferred Props

Like regular Inertia pages, a modal may defer a prop, so it loads after the modal has opened. This lets the modal open faster.

## Make a Prop Deferred

Deferring modal props works the same as [deferring page props](https://inertiajs.com/docs/v3/data-props/deferred-props) in Inertia. Use the `defer` method and pass a callback that returns the data:

```php
use Inertia\Inertia;

// $invoice is the Invoice model of the route...

return Inertia::modal('Invoices/Show', [
    'invoice' => $invoice,
    'lines' => Inertia::defer(fn () => $invoice->lines),
]);
```

Once the modal opens, the package requests its deferred props from the modal's URL. Props in the same group load together, with one request per group, as on a regular page. To put props in a group, pass its name as the second argument of `defer`:

```php
return Inertia::modal('Invoices/Show', [
    'invoice' => $invoice,
    'lines' => Inertia::defer(fn () => $invoice->lines),
    'payments' => Inertia::defer(fn () => $invoice->payments, 'billing'),
    'refunds' => Inertia::defer(fn () => $invoice->refunds, 'billing'),
]);
```

## `Deferred` Component

To render deferred props in your modal, use the `Deferred` component from this package instead of the one from Inertia. Inertia's own component reads the props of the page beneath the modals. Outside a modal, the package's `Deferred` is Inertia's own, so you may import it from this package everywhere:

```vue
<script setup>
import { Deferred } from '@inertiajs/vue3' // [!code --]
import { Deferred, Modal } from '@inertia-vuetify/modal' // [!code ++]

defineProps({
    invoice: Object,
    lines: Array,
})
</script>

<template>
    <Modal :title="`Invoice ${invoice.id}`">
        <Deferred data="lines">
            <template #fallback>
                <v-progress-linear indeterminate />
            </template>

            <InvoiceLines :lines="lines" />
        </Deferred>
    </Modal>
</template>
```

See Inertia's [Deferred Props](https://inertiajs.com/docs/v3/data-props/deferred-props) documentation for more on the `Deferred` component.
