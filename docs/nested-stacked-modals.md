# Nested / Stacked Modals

A modal may open other modals. Place a `ModalLink` or `ModalBtn` component inside the `Modal` component, and the new modal opens on top of the current one:

```vue
<template>
    <Modal>
        <ModalBtn href="/roles/create">
            Add Role
        </ModalBtn>
    </Modal>
</template>
```

Only the top modal handles the `Esc` key and outside clicks, and only the top modal has a scrim. The modals beneath it are hidden from assistive technology with `aria-hidden`. Closing a modal also closes the modals stacked on top of it, starting with the top one. Only a modal that closes because its [record is gone](reload-props.md#closing-unavailable-modals) leaves the modals on top of it open.

The modals beneath the top one cascade: they shrink and move up, so their top edge shows above a modal of the same size in front. To dim, hide, or blur them instead, see the [`stack`](configuration.md#stack) option.

## Replacing a Modal

To swap the top modal for a new one instead of stacking on it, such as for the steps of a wizard, you may add the `replace` prop to the `ModalLink` component. The top modal closes with the `replace` [close reason](close-modal.md#close-reasons), and the new modal opens in its place:

```vue
<template>
    <Modal title="Step 1">
        <ModalBtn href="/onboarding/step-2" replace>
            Next Step
        </ModalBtn>
    </Modal>
</template>
```

The `visitModal` function accepts the same `replace` option:

```js
visitModal('/onboarding/step-2', { replace: true })
```

A `navigate` modal that replaces another `navigate` modal takes over its history entry, so the Back button skips the replaced modal.

The `close` event of the `ModalLink` that opened the first step fires with the `replace` reason once the next step opens, and the later steps don't report to that link. To act once the last step closes, such as to reload the modal that opened the wizard, listen to the `focus` event of that modal, which fires once no other modal is stacked on it.

### Replacing From the Server

The server may also decide that a modal replaces the one it's opened from, with the `replace` method:

```php
return Inertia::modal('Onboarding/StepTwo')
    ->baseRoute('dashboard')
    ->replace();
```

This also applies when a form in a modal redirects to a modal route. The modal the redirect lands on replaces the top modal instead of stacking on it. A `replace` option on the `ModalLink` or the `visitModal` call takes precedence over the server.

## Communicating Between Modals

The `Modal` slot props contain the `getParentModal` and `getChildModal` functions, which return the modal beneath and the modal on top of the current one. Both return `null` when there's no such modal. For example, a child modal may emit an event to its parent modal:

```vue
<template>
    <Modal #default="{ getParentModal }">
        <v-btn @click="getParentModal().emit('message', 'Hello from child')">
            Push message to parent
        </v-btn>
    </Modal>
</template>
```

Alternatively, you may use the `ref` attribute to get a reference to the modal component and call the method on it:

```vue
<script setup>
import { ref } from 'vue'

const modalRef = ref(null)

function sendMessageToParent() {
    modalRef.value.getParentModal().emit('message', 'Hello from child')
}
</script>

<template>
    <Modal ref="modalRef">
        <!-- ... -->
    </Modal>
</template>
```

The parent modal listens to the event like any other event:

```vue
<template>
    <Modal @message="handleMessage">
        <!-- ... -->
    </Modal>
</template>
```

## Listen for Changes

Instead of emitting your own events, you may listen to these built-in events on the `ModalLink` and `ModalBtn` components:

- `after-enter`: Triggered once the modal has finished its enter transition.
- `close`: Triggered when the modal closes.
- `after-leave`: Triggered after the modal has closed, its transition has ended, and it has been removed from the DOM.
- `blur`: Triggered when another modal opens on top of the modal, so it's no longer the top modal.
- `focus`: Triggered when the child modal closes and the modal is the top modal again.

For example, the parent modal may react once the child modal closes:

```vue
<script setup>
function handleClosedChildModal() {
    console.log('Child modal closed')
}
</script>

<template>
    <Modal>
        <ModalLink href="/roles/create" @close="handleClosedChildModal">
            Add Role
        </ModalLink>
    </Modal>
</template>
```

Another example is reloading the parent modal's props once the child modal closes, as described in [Reload Props](reload-props.md#example-with-nested--stacked-modal).

## Returning a Result to the Parent

The `close` event receives the `reason` and the `result` the child modal closed with. A child modal may close with a result, such as the role it created, so the parent modal may select it without a reload:

```vue
<script setup>
import { useForm } from '@inertiajs/vue3'

const form = useForm({ name: '', role_id: null })
</script>

<template>
    <Modal>
        <ModalLink href="/roles/create" @close="({ result }) => result && (form.role_id = result.id)">
            Add Role
        </ModalLink>
    </Modal>
</template>
```

The child modal closes with a result through its `resolve` method, or from the server with the `result` argument of `closeModal`, as the next section shows. The result goes to the `ModalLink` that opened the child modal, so each level only hears from the modal right above it. See [Closing With a Result](close-modal.md#closing-with-a-result) for the other ways to receive it.

## Form Submissions in Nested Modals

A form in a nested modal submits like any other Inertia form. Once the controller redirects back with `closeModal`, only the top modal closes, and the parent modal stays open:

```php
use App\Http\Requests\StoreRoleRequest;
use App\Models\Role;

class RoleController
{
    public function store(StoreRoleRequest $request)
    {
        Role::create($request->validated());

        return back()->closeModal();
    }
}
```

The form in the child modal uses Inertia's form helper:

```vue
<script setup>
import { useForm } from '@inertiajs/vue3'

const form = useForm({ name: '' })
</script>

<template>
    <Modal title="New Role">
        <v-form @submit.prevent="form.post('/roles')">
            <v-text-field v-model="form.name" label="Name" :error-messages="form.errors.name" />

            <v-btn type="submit" color="primary" :loading="form.processing">Save</v-btn>
        </v-form>
    </Modal>
</template>
```

A validation error redirects back to the page beneath the modals as well, which keeps every modal open and shows the error in the form. See [Closing From the Server](close-modal.md#closing-from-the-server) for more.

To hand the created role back to the parent modal, pass it as the `result`:

```php
$role = Role::create($request->validated());

return back()->closeModal(result: ['id' => $role->id, 'name' => $role->name]);
```

### Closing Several Levels

A form in the third modal of a stack may finish the work of the second one as well, such as a role picker inside an invite modal. To close both, pass the number of modals to close as `levels`. The modals beneath them stay open, and the result goes to the lowest modal that closes, so the modal that opened it receives the result:

```php
// $role is the Role the form created...

return back()->closeModal(levels: 2, result: ['id' => $role->id]);
```
