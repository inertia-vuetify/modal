# Configuration

The `ModalLink`, `ModalBtn`, and `Modal` components accept several props that customize the behavior and style of a modal. You may also change the defaults for every modal in your app, or build the options on the server.

## Available Props

You may use the following props on the `ModalLink`, `ModalBtn`, and `Modal` components. The props you pass to a link take precedence over the ones you pass to `Modal`, which take precedence over the [default configuration](#default-configuration). The `visitModal` function takes the same props in its `config` option, as described in [Programmatic Usage](programmatic-usage.md#options). The `blocking`, `initial-focus`, and `final-focus` props have no default in the configuration.

The `Modal` component also takes the `title` and `description` props, described in [Basic Usage](basic-usage.md#title-and-description), and the `dialog-props` and `card-props` props, described in [Styling](styling.md#dialog-and-card-props).

### `blocking`

A modal blocks the page beneath it by default, so the page doesn't respond to clicks or the keyboard until the modal closes. To leave the page interactive, you may set `blocking` to `false`:

```vue
<template>
    <ModalLink href="/notes/create" :blocking="false">
        New Note
    </ModalLink>
</template>
```

A non-blocking modal has no scrim, and leaves the page scrollable. Focus may move between the modal and the page, the `Esc` key closes the modal only while focus is inside it, and clicks outside it never close it. Its dialog has `aria-modal="false"`.

### `close-button`

The `close-button` prop shows or hides the close button of the modal. The close button is shown by default. It sits in the header of a modal that has one, and floats in the top corner of the card otherwise:

```vue
<template>
    <ModalLink href="/users/create" :close-button="false">
        Create User
    </ModalLink>
</template>
```

To render your own close button, see [Close Modal](close-modal.md). To change the text screen readers announce for the close button, see [Close Button Label](#close-button-label).

### `close-explicitly`

By default, a modal closes when the user clicks outside of it, presses the `Esc` key, or [swipes](#swipe-to-close) a slideover or sheet away. To turn all three off, you may set `close-explicitly` to `true`. The user then closes the modal with the close button or with your own code:

```vue
<template>
    <ModalLink href="/users/create" :close-explicitly="true">
        Create User
    </ModalLink>
</template>
```

### `close-on-click-outside`

The `close-on-click-outside` prop controls whether clicking outside the modal closes it, and is `true` by default. To keep the modal open on outside clicks while `Esc` still closes it, you may set the prop to `false`:

```vue
<template>
    <ModalLink href="/users/create" :close-on-click-outside="false">
        Create User
    </ModalLink>
</template>
```

### `close-on-escape`

The `close-on-escape` prop controls whether the `Esc` key closes the modal, and is `true` by default. To keep the modal open on `Esc` while outside clicks still close it, you may set the prop to `false`:

```vue
<template>
    <ModalLink href="/users/create" :close-on-escape="false">
        Create User
    </ModalLink>
</template>
```

> [!TIP] closeExplicitly, closeOnClickOutside, and closeOnEscape
> Use `closeExplicitly` to turn off outside clicks, the `Esc` key, **and** swipes, whatever the other two props say. Use `closeOnClickOutside` or `closeOnEscape` to turn off one of them while the other still closes the modal. Once one of them keeps the modal open, the dialog bounces and the modal emits a `close-prevented` event, as described in [Prevented Closes](close-modal.md#prevented-closes).

### `final-focus`

Once a modal closes, focus returns to the element that had it before the modal opened, usually the link or button that opened it. Sometimes that element is gone, such as the delete button of a row you just deleted. The `final-focus` prop sets the element to focus instead, as a CSS selector or an element:

```vue
<template>
    <ModalLink :href="`/users/${user.id}/delete`" final-focus="#users-heading">
        Delete
    </ModalLink>
</template>
```

The package looks up the selector on the whole page once the modal closes. A selector that matches nothing returns focus to the element that opened the modal. An element that isn't focusable by itself, such as a heading, needs a `tabindex="-1"` attribute.

### `fullscreen`

The `fullscreen` prop makes the modal fill the screen, as a Vuetify fullscreen dialog. It's `false` by default. A fullscreen modal works well with [inside scroll](#scroll), so its [header and footer](modal-layout.md#header-and-footer) stay at the top and bottom of the screen while its body scrolls:

```vue
<template>
    <ModalLink href="/posts/create" fullscreen scroll="inside">
        New Post
    </ModalLink>
</template>
```

### `fullscreen-below`

The `fullscreen-below` prop makes the modal fill the screen on screens narrower than a breakpoint, like the [`fullscreen`](#fullscreen) prop does, and keeps it a dialog on wider screens. Valid values are `sm`, `md`, `lg`, `xl`, and `2xl`. It's `false` by default:

```vue
<template>
    <ModalLink href="/users/create" fullscreen-below="md">
        Create User
    </ModalLink>
</template>
```

The breakpoints are the [display thresholds](https://vuetifyjs.com/en/features/display-and-platform/) of Vuetify, so they follow the `display` option of `createVuetify`. With Vuetify's defaults, they are:

| Breakpoint | Width |
| --- | --- |
| `sm` | 600px |
| `md` | 840px |
| `lg` | 1145px |
| `xl` | 1545px |
| `2xl` | 2138px, Vuetify's `xxl` |

The modal changes as soon as the screen crosses the breakpoint, such as when a phone turns sideways. To let every modal fill the screen on phones, you may set it in the [default configuration](#default-configuration):

```js
putConfig('modal.fullscreenBelow', 'sm')
```

A modal may then pass `false` to stay a dialog at every width.

### `initial-focus`

Once a modal opens, the first element in it with the `autofocus` attribute gets focus, or else the dialog itself. The `initial-focus` prop sets the element to focus instead, as a CSS selector of an element in the modal, or an element in it:

```vue
<template>
    <ModalLink href="/users/1/edit" initial-focus="#email">
        Change Email
    </ModalLink>
</template>
```

The content of a modal renders once the modal opens, so a selector is the way to point to an element in it. The element gets focus once the enter animation has finished. A selector that matches nothing leaves focus to the `autofocus` element or the dialog, as usual.

### `max-width`

The `max-width` prop sets the maximum width of the modal. The default is `lg` for modals and `sm` for slideovers:

```vue
<template>
    <ModalLink href="/users/create" max-width="2xl">
        Create User
    </ModalLink>
</template>
```

The values name the following widths:

| `max-width` | Width |
| --- | --- |
| `sm` | 384px |
| `md` | 448px |
| `lg` | 512px |
| `xl` | 576px |
| `2xl` | 672px |
| `3xl` | 768px |
| `4xl` | 896px |
| `5xl` | 1024px |
| `6xl` | 1152px |
| `7xl` | 1280px |
| `full` | 100% |

Any other value, such as `900px`, gets the default width of the type: `lg` for a modal and `sm` for a slideover. For a width of your own, pass it to the dialog on the `Modal` component instead:

```vue
<template>
    <Modal :dialog-props="{ maxWidth: 900 }">
        <!-- ... -->
    </Modal>
</template>
```

The `getMaxWidth` function of the package returns the width of a value, such as `getMaxWidth('xl')` for `576px`. It takes the value to fall back to as its second argument, which is `lg` by default.

To fill the whole screen, see [`fullscreen`](#fullscreen). A slideover at the `top` or `bottom` and a [bottom sheet](#sheet-below) always span the width of the screen, so they ignore `max-width`.

### `part-classes`

The `part-classes` prop adds classes to the parts of the modal, such as its panel, title, or footer:

```vue
<template>
    <ModalLink href="/users/create" :part-classes="{ body: 'pa-8' }">
        Create User
    </ModalLink>
</template>
```

See [Part Classes](styling.md#part-classes) for the available parts.

### `portal`

The `portal` prop sets the element the dialog is attached to, as a CSS selector or an element. Modals render into `body` by default, and so does a selector that matches no element:

```vue
<template>
    <ModalLink href="/users/create" portal="#modals">
        Create User
    </ModalLink>
</template>
```

To change the element for every modal, see [Default Portal](#default-portal).

### `position`

The `position` prop sets the position of the modal. The default is `center` for modals and `right` for slideovers. Valid values for modals are `bottom`, `center`, and `top`. Valid values for slideovers are `left`, `right`, `top`, and `bottom`:

```vue
<template>
    <ModalLink href="/users/create" position="top">
        Create User
    </ModalLink>
</template>
```

A slideover at the `left` or `right` takes the full height of the screen. The sides are physical, so a `left` slideover stays on the left in a right-to-left app. A slideover at the `top` or `bottom` slides in from that edge, spans the width of the screen, and takes its height from its content:

```vue
<template>
    <ModalLink href="/products/filters" slideover position="bottom">
        Filters
    </ModalLink>
</template>
```

### `reload-on-close`

The `reload-on-close` prop reloads the page beneath the modal once the user closes the modal, so the page shows what the user changed in it. A modal on top of another modal reloads that modal instead, with its [`reload`](reload-props.md) method. It's `false` by default:

```vue
<template>
    <ModalLink href="/invoices/1/edit" reload-on-close>
        Edit Invoice
    </ModalLink>
</template>
```

To reload some props only, you may pass an object with `only` or `except`, like a [partial reload](https://inertiajs.com/docs/v3/data-props/partial-reloads):

```vue
<template>
    <ModalLink href="/invoices/1/edit" :reload-on-close="{ only: ['invoices', 'total'] }">
        Edit Invoice
    </ModalLink>
</template>
```

The prop reloads for the [close reasons](close-modal.md#close-reasons) of the user and your own code: `escape`, `outside`, `close-button`, `swipe`, `back`, and `programmatic`. A modal that closes for the `navigation`, `server`, `replace`, or `error` reason doesn't reload what's beneath it, as the page beneath either changes or already got fresh props from the server. Modals that close together, such as a modal and the modals stacked on it, reload what stays beneath them once.

To reload every open modal that has a URL and the page beneath them, pass `all`:

```vue
<template>
    <ModalLink href="/appointments/1/edit" reload-on-close="all">
        Edit Appointment
    </ModalLink>
</template>
```

To reload some props of the whole stack, or to [close modals whose record is gone](reload-props.md#closing-unavailable-modals), use an object with `all: true`:

```js
visitModal('/appointments/1/edit', {
    config: {
        reloadOnClose: { all: true, only: ['appointments'], closeOnError: [404] },
    },
})
```

The dialogs of the [`confirm` and `alert`](confirm-dialogs.md) functions never reload what's beneath them, also when the [default configuration](#default-configuration) turns the option on for every modal.

### `role`

The `role` prop sets the role of the dialog, which tells screen readers what kind of dialog it is. The default is `dialog`. For an urgent message that needs a response, such as a confirmation before deleting something, you may set it to `alertdialog`:

```vue
<template>
    <ModalLink href="/users/1/delete" role="alertdialog">
        Delete User
    </ModalLink>
</template>
```

An alert dialog should have a title and a description, as described in [Title and Description](basic-usage.md#title-and-description). On `ModalLink`, any other `role`, such as `menuitem`, stays on the link element itself.

### `scroll`

The `scroll` prop sets what scrolls once the content of a modal is taller than the screen. A Vuetify dialog stays within the screen. With `outside`, the whole card scrolls, along with its header and footer. With `inside`, only the body scrolls, so the [header and footer](modal-layout.md#header-and-footer) stay in view. Modals default to `outside`, and slideovers to `inside`:

```vue
<template>
    <ModalLink href="/users/create" scroll="inside">
        Create User
    </ModalLink>
</template>
```

### `sheet-below`

The `sheet-below` prop shows the modal as a bottom sheet on screens narrower than a breakpoint: across the width of the screen, attached to its bottom, with rounded top corners. The sheet slides up from the bottom, and the user may [swipe it down](#swipe-to-close) to close it. A grab handle at its top shows that the sheet swipes, unless `swipe-to-close` is off. On wider screens, it stays a modal. Valid values are the breakpoints of [`fullscreen-below`](#fullscreen-below): `sm`, `md`, `lg`, `xl`, and `2xl`. It's `false` by default:

```vue
<template>
    <ModalLink href="/posts/1/share" sheet-below="sm">
        Share
    </ModalLink>
</template>
```

A sheet is as tall as its content, up to 85% of the screen. Beyond that, its body scrolls between its [header and footer](modal-layout.md#header-and-footer), whatever its [`scroll`](#scroll) prop. A slideover may show as a sheet as well.

An open modal turns into a sheet and back as the screen crosses the breakpoint, such as when a phone turns sideways. Filling the screen wins over the sheet. A [`fullscreen`](#fullscreen) modal never shows as a sheet, and a modal with [`fullscreen-below`](#fullscreen-below) fills the screen below that breakpoint and shows as a sheet from there up to its `sheet-below` breakpoint.

To show every modal as a sheet on phones, set it in the [default configuration](#default-configuration):

```js
putConfig('modal.sheetBelow', 'sm')
```

The [confirm and alert dialogs](confirm-dialogs.md) still stay in the middle of the screen at every width.

### `slideover`

The `slideover` prop opens the page as a slideover instead of a modal. It's `false` by default:

```vue
<template>
    <ModalLink href="/users/create" slideover>
        Create User
    </ModalLink>
</template>
```

### `stack`

The `stack` prop sets how a modal looks while another modal is open on top of it. The default is `cascade`: the modal shrinks by 5% and moves up by `1rem`, so its top edge shows above a modal of the same size in front. A slideover or sheet moves away from its edge instead, so one at the `bottom` moves up and one at the `top` moves down, and a modal at the `top` position moves down. Each level deeper shrinks and darkens it a little further, and modals three or more levels deep are hidden.

The other styles are `dim`, `blur`, `hide`, and `none`. The `dim` style darkens the modal beneath, `blur` blurs it, `hide` hides it until the modal on top closes, and `none` leaves it as it is:

```vue
<template>
    <ModalLink href="/users/create" stack="dim">
        Create User
    </ModalLink>
</template>
```

The style belongs to the modal beneath, so a `dim` modal stays dimmed under any modal you open on top of it. To change the style of every modal, set the `stack` option of the [default configuration](#default-configuration):

```js
putConfig('stack', 'hide')
```

See [Stacked Modals](styling.md#stacked-modals) for the attributes to style a covered modal with.

### `swipe-to-close`

On touch screens, the user may swipe a slideover toward its edge, or a [bottom sheet](#sheet-below) down, to close it. A swipe of at least 64 pixels closes the modal. The panel stays in place during the swipe, and leaves with its usual animation. The `swipe-to-close` prop turns this off. It's `true` by default:

```vue
<template>
    <ModalLink href="/users/create" slideover :swipe-to-close="false">
        Create User
    </ModalLink>
</template>
```

A swipe closes the modal with the `swipe` [close reason](close-modal.md#close-reasons), so [`close-explicitly`](#close-explicitly) and a [before-close callback](close-modal.md#before-close) may keep it open. The dialog then bounces, and the modal emits [`close-prevented`](close-modal.md#prevented-closes). The `close-on-escape` and `close-on-click-outside` props don't apply to a swipe.

A centered modal doesn't swipe, unless it shows as a sheet. A touch that starts on a form field, a text editor, a slider, a color picker, a media player, or a draggable element never closes the modal, and neither does a swipe in a Vuetify carousel or window. To keep swipes on an element of your own from closing the modal, such as on a map or a signature pad, give it the `data-inertiaui-no-swipe` attribute:

```vue
<template>
    <Modal slideover>
        <div data-inertiaui-no-swipe>
            <!-- ... -->
        </div>
    </Modal>
</template>
```

## Visit Options

The `ModalLink` and `ModalBtn` components and the `visitModal` function accept a few more options, which apply to the visit that opens the modal rather than to the modal itself:

- `navigate` shows the modal URL in the address bar and gives the modal a history entry. See [Base Route / URL](base-route-url.md).
- `replace` closes the modal on top of the stack and opens the new modal in its place. See [Replacing a Modal](nested-stacked-modals.md#replacing-a-modal).
- `instant` opens the modal at once with a loading panel, and shows the page once the server responds. See [Instant Modals](prefetching.md#instant-modals).
- `progress` sets the delay of the progress bar, or hides it. See [Progress Bar](prefetching.md#progress-bar).
- `before-close`, or `beforeClose` in `visitModal`, may keep the modal open. See [Before Close](close-modal.md#before-close).

## Default Configuration

To set the defaults for every modal and slideover, import the `putConfig` function, such as in your `app.js` file:

```js
import { putConfig } from '@inertia-vuetify/modal'
```

You may call `putConfig` with an object of the defaults you want to set. The following example sets every option to its default value. Modals and slideovers have separate keys:

```js
import { confirm, putConfig } from '@inertia-vuetify/modal'

putConfig({
    type: 'modal',
    navigate: false,
    useNativeDialog: true, // has no effect, as Vuetify renders the dialog
    progress: { delay: 250 },
    portal: 'body',
    skeleton: null,
    // loading and alertDialog: the loading panel and the dialog of the package, which stay when you leave the keys out
    confirm: (message) => confirm(message), // the confirm function of the package
    stack: 'cascade',
    role: 'dialog',
    reloadOnClose: false,
    closeLabel: 'Close',
    confirmText: 'Confirm',
    cancelText: 'Cancel',
    okText: 'OK',
    modal: {
        closeButton: true,
        closeExplicitly: false,
        closeOnClickOutside: true,
        closeOnEscape: true,
        maxWidth: 'lg',
        partClasses: {},
        position: 'center',
        scroll: 'outside',
        fullscreen: false,
        fullscreenBelow: false,
        sheetBelow: false,
        swipeToClose: true,
    },
    slideover: {
        closeButton: true,
        closeExplicitly: false,
        closeOnClickOutside: true,
        closeOnEscape: true,
        maxWidth: 'sm',
        partClasses: {},
        position: 'right',
        scroll: 'inside',
        fullscreen: false,
        fullscreenBelow: false,
        sheetBelow: false,
        swipeToClose: true,
    },
})
```

The `type` option opens every modal as a slideover once you set it to `slideover`. The `stack` option sets the [stack style](#stack) of every modal, and the `role` option sets the [role](#role) of every dialog. The `reloadOnClose` option makes every modal [reload what's beneath it](#reload-on-close) once the user closes it. The `confirmText`, `cancelText`, and `okText` options hold the default texts of the buttons of the `confirm` and `alert` functions, as described in [Button Texts](confirm-dialogs.md#button-texts).

The other options have their own sections: `closeLabel` in [Close Button Label](#close-button-label), `loading` in [Loading Panel](#loading-panel), and `confirm` in [Confirming Unsaved Changes](#confirming-unsaved-changes). The `navigate` option is covered in [Base Route / URL](base-route-url.md#configure-globally), and the `skeleton` option in [Skeleton](base-route-url.md#skeleton).

You don't need to pass the whole object. The keys you leave out get their default values, even when an earlier `putConfig` call set them:

```js
putConfig({
    modal: {
        closeButton: false,
    },
})
```

Alternatively, you may pass a key in dot notation and a value to the `putConfig` function, which leaves the other options as they are:

```js
putConfig('modal.closeButton', false)
```

### Progress Bar

Inertia's progress bar shows once a modal request takes longer than 250 milliseconds. You may change the delay for every modal with the `progress` option:

```js
putConfig('progress', { delay: 500 })
```

To hide the progress bar for modal requests, set the option to `false`:

```js
putConfig('progress', false)
```

### Default Portal

Modals render into `body` by default. To attach every dialog to another element, set the `portal` option to a CSS selector or an element:

```js
putConfig('portal', '#modals')
```

### Close Button Label

The close button shows Vuetify's `$close` icon, with a label for screen readers. The label is the `$vuetify.close` message of your Vuetify locale, so it follows the language of your app. To use another text, set the `closeLabel` option:

```js
putConfig('closeLabel', 'Dismiss')
```

### Loading Panel

An [instant modal](prefetching.md#instant-modals) shows a loading panel until its page arrives: the `Modal` component, with the props of the link or the `config` option of `visitModal`, with a `v-skeleton-loader` for the title and one for the content. To show something else, set the `loading` option to a component whose root is a `Modal` or `HeadlessModal` component:

```vue
<!-- LoadingModal.vue -->
<script setup>
import { Modal } from '@inertia-vuetify/modal'
</script>

<template>
    <Modal>
        <v-progress-linear indeterminate />
    </Modal>
</template>
```

```js
import LoadingModal from './LoadingModal.vue'

putConfig('loading', LoadingModal)
```

The `loading` prop of the `ModalRoot` component takes precedence over the option, for a [custom setup](custom-app-mounting.md#loading-panel).

Only the props of the link or the visit reach the loading panel, as the page's `Modal` component isn't known until the page arrives. Props the page's `Modal` declares, such as `max-width` or `slideover`, apply once it shows, so set them on the link as well, or the modal changes its size when the page replaces the loading panel.

### Confirming Unsaved Changes

A [guard](close-modal.md#unsaved-changes) asks the user before unsaved changes get lost, with the [`confirm`](confirm-dialogs.md) function of the package by default. To ask with a dialog of your own, set the `confirm` option to a function that returns `true` when the user discards the changes, or a promise that resolves to it:

```js
putConfig('confirm', (message, { modal, reason }) => {
    return new Promise((resolve) => {
        openMyConfirmDialog({ message, onConfirm: () => resolve(true), onCancel: () => resolve(false) })
    })
})
```

The function receives the message of the guard, the modal, and the [reason](close-modal.md#close-reasons) it would close. To ask with the browser's own dialog instead, return the answer of `window.confirm`:

```js
putConfig('confirm', (message) => window.confirm(message))
```

A reload or closing the tab always asks with the browser's own dialog, as browsers allow no other.

### Reading Configuration

You may read the current configuration with the `getConfig` function. It returns `null` for a key that isn't set:

```js
import { getConfig } from '@inertia-vuetify/modal'

const navigate = getConfig('navigate')
const maxWidth = getConfig('modal.maxWidth')
const allConfig = getConfig()
```

### Resetting Configuration

To reset the configuration to the defaults, use the `resetConfig` function:

```js
import { resetConfig } from '@inertia-vuetify/modal'

resetConfig()
```

## Server-Side Configuration

Sometimes the server decides how a modal opens, such as for the row actions of a table. To build the options on the server, you may use `ModalVisit` and `ModalConfig`. Their `toArray` output matches the options of the `visitModal` function, so you may pass them to the frontend as a prop:

```php
use InertiaUI\Modal\ModalConfig;
use InertiaUI\Modal\ModalVisit;

return Inertia::render('Users/Index', [
    'users' => User::paginate(),
    'editModal' => ModalVisit::make()
        ->navigate()
        ->config(
            ModalConfig::make()
                ->slideover()
                ->maxWidth('xl')
        ),
]);
```

On the page, pass the prop to `visitModal` as its options. Options you didn't set on the server arrive as `null`, so they keep their defaults:

```js
visitModal(`/users/${user.id}/edit`, props.editModal)
```

### `ModalVisit` Methods

The `ModalVisit` class has the `method`, `data`, `headers`, `queryStringArrayFormat`, `navigate`, `replace`, `instant`, `progress`, and `config` methods, which set the `visitModal` options of the same name. Calling `navigate`, `replace`, or `instant` without an argument turns the option on. See [Visit Options](#visit-options) for what these three do.

The `progress` method sets the delay of the [progress bar](#progress-bar) in milliseconds. To hide the progress bar for the visit, pass `false`:

```php
use InertiaUI\Modal\ModalVisit;

$visit = ModalVisit::make()->progress(delay: 500);

$quiet = ModalVisit::make()->progress(false);
```

The `config` method accepts a `ModalConfig`, or a closure that receives a new `ModalConfig`:

```php
use InertiaUI\Modal\ModalConfig;
use InertiaUI\Modal\ModalVisit;

$visit = ModalVisit::make()
    ->config(fn (ModalConfig $config) => $config
        ->slideover()
        ->left()
    );
```

### `ModalConfig` Methods

The `ModalConfig` class has a method for each of the [available props](#available-props) except `portal`, such as `closeOnEscape` for the `close-on-escape` prop. The `modal` and `slideover` methods set the type. The methods of the boolean props, such as `closeExplicitly` and `swipeToClose`, take a boolean, and turn the option on when you call them without an argument. The other methods take the following values:

| Method | Value |
| --- | --- |
| `initialFocus`, `finalFocus` | A CSS selector |
| `maxWidth` | A width from `sm` to `7xl`, or `full` |
| `fullscreenBelow`, `sheetBelow` | A breakpoint from `sm` to `2xl`, or `false` |
| `position` | A `ModalPosition` enum, such as `ModalPosition::Left` |
| `role` | `ModalRole::Dialog` or `ModalRole::AlertDialog` |
| `scroll` | `ModalScroll::Outside` or `ModalScroll::Inside` |
| `stack` | The name of a [stack style](#stack) |
| `reloadOnClose` | A boolean, or the props to reload as the `only` or `except` argument, such as `reloadOnClose(only: ['invoices'])` |
| `partClass` | A part and its classes, as a string or a list, or `null` |
| `partClasses` | An array of classes by part |

The `maxWidth`, `fullscreenBelow`, and `sheetBelow` methods throw an `InvalidArgumentException` for any other value. The `top`, `center`, `bottom`, `left`, and `right` methods are shortcuts for `position`. A slideover takes every position except `center`.

The `reloadOnClose` method requires version 4.2 or later of the `inertiaui/modal` Laravel package. To [reload the whole stack](#reload-on-close) or close modals on an error status, pass the options to the constructor instead:

```php
use InertiaUI\Modal\ModalConfig;

$config = new ModalConfig(reloadOnClose: [
    'all' => true,
    'only' => ['appointments'],
    'closeOnError' => [404],
]);
```

The `ModalVisit` and `ModalConfig` classes also have a `new` method, which works like `make`.
