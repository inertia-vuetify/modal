# Close Modal

Modals and slideovers close in several ways: through the close button, the `Esc` key, a click outside the modal, a swipe, the browser's Back button, your own code, or an instruction from the server. This page covers each of them. It also covers how a modal hands a result back to the code that opened it, how to keep a modal open with a before-close callback or a guard for unsaved changes, and how a modal lets the user know that it stays open.

## Closing From the Client

Both the modal and the slideover have a close button by default. You may hide it with the `close-button` prop, as documented in [Configuration](configuration.md#close-button). To close the modal from your own button, use the `close` slot prop of the `Modal` component:

```vue
<template>
    <Modal v-slot="{ close }">
        <v-btn @click="close">Close</v-btn>
    </Modal>
</template>
```

Alternatively, you may use the `ref` attribute to get a reference to the modal component and call its `close` method:

```vue
<script setup>
import { ref } from 'vue'

const modalRef = ref(null)

function closeModal() {
    modalRef.value.close()
}
</script>

<template>
    <Modal ref="modalRef">
        <!-- ... -->
    </Modal>
</template>
```

A child component of the modal may also close it with the `close` method of the [`useModal`](modal-props.md#accessing-props-using-usemodal) function.

Closing a modal also closes the modals stacked on top of it, starting with the top one. The `close` method runs the [before-close callbacks](#before-close), and returns a promise that resolves to `false` when a callback kept one of the modals open. To close a modal whatever its callbacks say, pass the `force` option, such as `close('programmatic', { force: true })`.

## Closing With a Result

A modal may hand a value back to the code that opened it, such as the role a nested modal created, so the modal beneath it may select that role. To close the modal with a result, call its `resolve` method with the value:

```vue
<template>
    <Modal v-slot="{ resolve }">
        <v-btn @click="resolve({ id: 5, name: 'Editor' })">Use this role</v-btn>
    </Modal>
</template>
```

The `resolve` method closes the modal with the `programmatic` [close reason](#close-reasons). To close with another reason, pass the value as the `result` option of the `close` method, such as `close('close-button', { result: false })`. A ref and the [`useModal`](modal-props.md#accessing-props-using-usemodal) function have both methods as well.

The opener receives an object with the `reason` the modal closed with and its `result`, which is `undefined` when the modal closed without one. The `close` event of the `ModalLink` and `ModalBtn` components receives this object:

```vue
<script setup>
import { ref } from 'vue'

const roleId = ref(null)
</script>

<template>
    <ModalBtn href="/roles/create" @close="({ result }) => result && (roleId = result.id)">
        Add Role
    </ModalBtn>
</template>
```

In TypeScript, the result is `unknown`. The server or the modal decides what the result holds, so the type isn't checked at runtime.

The `visitModal` function resolves to the modal once it opens. Its `closed` property is a promise that resolves to the same object once the modal closes, so you may await the result in the code that opened it:

```js
const modal = await visitModal('/roles/create')
const { result } = await modal.closed

if (result) {
    form.role_id = result.id
}
```

The `onClose` option of `visitModal` and the `close` event of the `Modal` component receive the same object. The promise resolves once the modal closes, after the [before-close callbacks](#before-close) let it, so it stays pending while a callback keeps the modal open. The result belongs to the modal you close. The modals stacked on top of it close first, without a result.

## Closing From the Server

A form in a modal usually submits with Inertia's [form helper](https://inertiajs.com/docs/v3/the-basics/forms) and redirects back. A redirect back to the page beneath the modals keeps them open, so validation errors show in the modal. A redirect to the URL of the top modal keeps it open as well, and refreshes its props. To close the modal once the form succeeds, chain the `closeModal` method to the redirect:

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

The `closeModal` method closes the top modal, so a parent modal beneath it stays open. The same controller works whether the modal opened on its own or on top of another one, so you don't need to know where the modal sits in the stack. To close every modal, pass `all: true`:

```php
return back()->closeModal(all: true);
```

The redirect keeps working like any other redirect, so you may chain methods such as `with` to flash a message to the page.

To close more than the top modal, pass the number of modals to close as `levels`. A form in a nested modal may then close its own modal and the one beneath it, while the modals further down stay open:

```php
return back()->closeModal(levels: 2);
```

> [!NOTE] Closing Counts From the Top
> The server closes the modals at the top of the stack once the response arrives, not the modal that sent the request. A form in the top modal closes its own modal. A request from elsewhere closes the top modal as well, such as a form on the page beneath a [non-blocking](configuration.md#blocking) modal. The same goes for a modal that opened on top while the request was still running. To close the modal that sent the request, you may use the [`closeOnSuccess`](#closing-from-the-form) method instead.

### Returning a Result

The `result` argument hands a value back to the opener, like the [`resolve`](#closing-with-a-result) method does in the browser. The lowest modal that closes receives the result, and its opener stays open. The modals above it close without one:

```php
use App\Http\Requests\StoreRoleRequest;
use App\Models\Role;

class RoleController
{
    public function store(StoreRoleRequest $request)
    {
        $role = Role::create($request->validated());

        return back()->closeModal(result: ['id' => $role->id, 'name' => $role->name]);
    }
}
```

The result may be any value that Inertia can send to the browser, such as an array, a string, or a number. An `Arrayable`, such as a model, becomes an array. Passing `null` closes the modal without a result.

To close several modals with a result, pass both `levels` and `result`, or `all: true` and `result` to close every modal:

```php
// $role is the Role the form created...

return back()->closeModal(levels: 2, result: ['id' => $role->id]);
```

### Closing From Other Code

To close modals from code that doesn't build the redirect, such as an action class, you may call the `Inertia::closeModal` method. It accepts the same `all`, `levels`, and `result` arguments:

```php
use App\Models\Role;
use Inertia\Inertia;

class CreateRole
{
    public function handle(array $attributes): Role
    {
        $role = Role::create($attributes);

        Inertia::closeModal();

        return $role;
    }
}
```

These methods send the instruction as [Inertia flash data](https://inertiajs.com/docs/v3/data-props/flash-data), so it reaches the browser with the next Inertia page response, such as the page a redirect leads to. Closing several levels counts the open modals from the top, and a number larger than the stack closes every modal.

## Closing From the Form

The form may also close the modal itself, such as when its controller redirects back without `closeModal`, or when it submits with Inertia's [`useHttp`](https://inertiajs.com/docs/v3/the-basics/http-requests) to an endpoint that returns JSON. The `closeOnSuccess` method of the [`useModal`](modal-props.md#accessing-props-using-usemodal) function returns options for the submit that close the modal once the request succeeds. A validation error keeps the modal open:

```vue
<script setup>
import { useForm } from '@inertiajs/vue3'
import { Modal, useModal } from '@inertia-vuetify/modal'

const form = useForm({ name: '' })
const { closeOnSuccess } = useModal()
</script>

<template>
    <Modal title="New Role">
        <v-form @submit.prevent="form.post('/roles', closeOnSuccess())">
            <v-text-field v-model="form.name" label="Name" :error-messages="form.errors.name" />
            <!-- ... -->
        </v-form>
    </Modal>
</template>
```

You may pass the other options of the submit to `closeOnSuccess`, which passes them on. Your own `onSuccess` callback runs before the modal closes. To hand a value back to the opener, pass it as the `result` option, or pass a function that receives what `onSuccess` receives, such as the response of `useHttp`:

```js
form.post('/roles', closeOnSuccess({ preserveScroll: true, onError: () => focusName() }))

http.post('/api/roles', closeOnSuccess({ result: (role) => role }))
```

The router accepts these options as well. A visit that lands on the page beneath the modals [keeps them open](base-route-url.md#visits-from-a-modal), so a filters slideover that reloads that page with `router.get` stays open unless you pass `closeOnSuccess`:

```js
router.get('/contacts', { status: 'active' }, closeOnSuccess())
```

The modal closes even while a [guard](#unsaved-changes) reports unsaved changes, as the request just saved them. It closes the modal that `useModal` belongs to, along with the modals stacked on top of it. A [local modal](local-modals.md) has no `useModal` in the component that declares it, so call `closeOnSuccess` on the `modalContext` slot prop.

## Before Close

To keep a modal open, such as when a form has unsaved changes, you may register a before-close callback with the `onBeforeClose` method of the [`useModal`](modal-props.md#accessing-props-using-usemodal) function. The callback receives an event with the `reason` the modal is closing, a `cancelable` flag, and a `cancel` function. Returning `false` or calling `cancel` keeps the modal open. For unsaved changes, the [`guard`](#unsaved-changes) method also covers reloads, visits to other pages, and the Back button:

```vue
<script setup>
import { Modal, useModal } from '@inertia-vuetify/modal'
import { useForm } from '@inertiajs/vue3'

const modal = useModal()
const form = useForm({ name: '' })

modal.onBeforeClose(({ cancelable, cancel }) => {
    if (cancelable && form.isDirty && !window.confirm('Discard your changes?')) {
        cancel()
    }
})
</script>

<template>
    <Modal>
        <!-- ... -->
    </Modal>
</template>
```

The `onBeforeClose` method returns a function that removes the callback again. The callback may also return a promise, such as the one of the [`confirm`](confirm-dialogs.md) function. The modal then waits for the promise before it closes, and stays open once it resolves to `false`.

The page that opens the modal may pass a callback as well, with the `before-close` prop of the `ModalLink` and `ModalBtn` components:

```vue
<template>
    <ModalLink href="/roles/create" :before-close="({ reason }) => reason !== 'outside'">
        Add Role
    </ModalLink>
</template>
```

The `visitModal` function accepts the same callback in its `beforeClose` option:

```js
visitModal('/roles/create', {
    beforeClose: ({ reason }) => reason !== 'outside',
})
```

### Unsaved Changes

A form with unsaved changes may get lost in more ways than closing the modal: a reload, closing the tab, a visit to another page, or the browser's Back button. The `guard` method of the [`useModal`](modal-props.md#accessing-props-using-usemodal) function protects the changes from all of them. It takes a function that tells whether there are unsaved changes, and while that function returns `true`:

- Closing the modal asks the user first, in a [confirm dialog](confirm-dialogs.md), for every [close reason](#close-reasons) that may keep it open.
- A visit to another page asks the user first. The visit is canceled once the user stays, and starts again once they confirm.
- The Back and Forward buttons ask the user first. The browser returns to the modal's history entry once the user stays.
- A reload, or closing the tab, shows the browser's own confirmation.

```vue
<script setup>
import { Modal, useModal } from '@inertia-vuetify/modal'
import { useForm } from '@inertiajs/vue3'

const form = useForm({ name: '' })

useModal().guard(() => form.isDirty)
</script>

<template>
    <Modal>
        <!-- ... -->
    </Modal>
</template>
```

The `guard` method returns a function that removes the guard again. A guard you add while the component sets up is removed once the component unmounts. A [local modal](local-modals.md) has no `useModal` in the component that declares it, so call `guard` from a component inside the modal.

The guard asks with the message "You have unsaved changes. Do you want to discard them?". You may pass another message as the second argument:

```js
modal.guard(() => form.isDirty, 'Discard the new role?')
```

The browser shows its own message on a reload or when the tab closes, as browsers don't show the message of the page.

#### Custom Confirmation

The guard asks the user with the [confirm dialog](confirm-dialogs.md) of the package by default, with the message as its title. To ask with a dialog of your own, or with the browser's `window.confirm`, set the `confirm` option of the [configuration](configuration.md#confirming-unsaved-changes) to a function that returns `true` when the user discards the changes, or a promise that resolves to it:

```js
import { putConfig } from '@inertia-vuetify/modal'

putConfig('confirm', (message, { modal, reason }) => myConfirmDialog(message))
```

The function receives the message, the modal, and the reason it would close. While the promise is pending, the modal stays open and the visit waits. Once it resolves to `true`, the modal closes, or the visit starts again.

### Close Reasons

The `reason` of the event is one of the following values:

| Reason | Description |
| --- | --- |
| `escape` | The user pressed the `Esc` key. |
| `outside` | The user clicked outside the modal. |
| `close-button` | The user clicked the close button. |
| `swipe` | The user [swiped](configuration.md#swipe-to-close) the slideover or sheet away. |
| `back` | The user went back in the browser history. |
| `navigation` | A visit went to another page than the one beneath the modals. |
| `server` | The server closed the modal with `closeModal`. |
| `replace` | Another modal [replaced](nested-stacked-modals.md#replacing-a-modal) this modal. |
| `programmatic` | Your code called the `close` or `resolve` method. |
| `error` | The request of an [instant modal](prefetching.md#instant-modals) failed, or a reload returned a status in [`closeOnError`](reload-props.md#closing-unavailable-modals). |

A visit to another page, and the Back and Forward buttons, ask the callbacks before they leave the modal, with the `navigation` or `back` reason and `cancelable` set to `true`. A callback that keeps the modal open cancels the visit, or returns the browser to the modal's history entry. Once the visit lands, or the browser restored the history entry, the modals close and the callbacks run again with `cancelable` set to `false`. A visit with a method other than `GET`, such as a form submission, doesn't ask, as its redirect may lead back to the page beneath the modals. A visit with Inertia's router or `Link` component asks as well when it opens another modal route, so open nested modals with `ModalLink`, `ModalBtn`, or `visitModal`.

A modal always closes for the `server`, `replace`, and `error` reasons, when a modal request redirects to a page that isn't a modal, and when the component that declares a local modal unmounts. The `cancelable` flag is `false` for them, and calling `cancel` has no effect. The callbacks still run, so you may use them to clean up.

Closing a modal asks the modals stacked on it first, with the same reason. A child modal that stays open keeps its parent open as well.

## Prevented Closes

A modal may stay open when the user presses the `Esc` key, clicks outside it, or [swipes it away](configuration.md#swipe-to-close). The [`closeExplicitly`](configuration.md#close-explicitly), [`closeOnEscape`](configuration.md#close-on-escape), and [`closeOnClickOutside`](configuration.md#close-on-click-outside) options turn these off, and a [before-close callback](#before-close) may cancel the close. The dialog then bounces briefly, with the animation of a persistent Vuetify dialog, so the user sees that the modal stays open on purpose.

The modal also emits a `close-prevented` event, which you may listen to on the `ModalLink`, `ModalBtn`, `Modal`, and `HeadlessModal` components, such as to explain why the modal stays open:

```vue
<template>
    <ModalLink
        href="/roles/create"
        :close-explicitly="true"
        @close-prevented="toast('Save or cancel the role first.')"
    >
        Add Role
    </ModalLink>
</template>
```

The `visitModal` function accepts the same listener in its `onClosePrevented` option:

```js
visitModal('/roles/create', {
    config: { closeExplicitly: true },
    onClosePrevented: ({ reason, preventedBy }) => console.log(reason, preventedBy),
})
```

The event receives an object with the `reason`, which is `escape`, `outside`, or `swipe`, and `preventedBy`, which is one of the following values:

| Prevented By | Description |
| --- | --- |
| `closeExplicitly` | The modal has the `closeExplicitly` option. It wins over the other two options. |
| `closeOnEscape` | The user pressed the `Esc` key, and the `closeOnEscape` option is `false`. |
| `closeOnClickOutside` | The user clicked outside the modal, and the `closeOnClickOutside` option is `false`. |
| `beforeClose` | A before-close callback returned `false` or called `cancel`, or the user kept the changes of a [guarded](#unsaved-changes) modal. |

Only the `Esc` key, outside clicks, and swipes emit the event. Your own code knows when its `close` call returns `false`.
