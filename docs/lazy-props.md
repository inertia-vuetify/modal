# Lazy Props

Lazy props delay the evaluation of a prop, so the modal doesn't receive it when it first opens. They work like [Inertia's lazy data evaluation](https://inertiajs.com/docs/v3/data-props/partial-reloads#lazy-data-evaluation), so the data only loads once you ask for it.

To make a prop lazy, use Inertia's `optional` method and pass a callback that returns the data:

```php
use Inertia\Inertia;

// $team is the Team model of the route...

return Inertia::modal('Teams/Show', [
    'team' => $team,
    'members' => Inertia::optional(fn () => $team->members),
]);
```

On the frontend, load the lazy prop with the `reload` method:

```vue
<script setup>
defineProps(['team', 'members'])
</script>

<template>
    <Modal #default="{ reload }">
        <v-btn @click="reload({ only: ['members'] })">
            Show members
        </v-btn>

        <div v-if="members?.length">
            <!-- Display members here -->
        </div>
    </Modal>
</template>
```

See [Reload Props](reload-props.md) for everything the `reload` method accepts. To load a lazy prop once part of the modal scrolls into view, see [Load When Visible](load-when-visible.md).
