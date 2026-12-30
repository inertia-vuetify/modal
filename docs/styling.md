# Styling

Modals and slideovers are Vuetify dialogs with a Vuetify card inside, so their colors, elevation, shape, and typography follow your Vuetify theme, in light and dark mode. The package ships no CSS. To change the look, use Vuetify's defaults for every modal, the `dialog-props` and `card-props` props for one modal, part classes for single parts, and the class names for your own CSS.

## Vuetify Defaults

To style every modal without touching the other dialogs of your app, use Vuetify's [global defaults](https://vuetifyjs.com/en/features/global-configuration/) under the `InertiaModal` key. The defaults of the dialog go under `VDialog`, and the defaults of its content, such as the card and the buttons, nest inside it:

```js
createVuetify({
    defaults: {
        InertiaModal: {
            VDialog: {
                scrim: 'primary',
                VCard: { rounded: 'xl' },
                VBtn: { variant: 'tonal' },
            },
        },
    },
})
```

The width and the position of a modal come from the options of the modal, so `maxWidth` and `location` have no effect in these defaults. Set `modal.maxWidth` and `modal.position` in the [default configuration](configuration.md#default-configuration) instead.

## Dialog and Card Props

For a single modal, the `Modal` component takes the `dialog-props` and `card-props` props, which pass props to its `v-dialog` and its `v-card`:

```vue
<template>
    <Modal :dialog-props="{ scrim: 'primary' }" :card-props="{ color: 'surface-variant' }">
        <!-- ... -->
    </Modal>
</template>
```

The package sets a few `v-dialog` props itself, whatever you pass: `model-value`, `scrim` on a modal that is covered or doesn't block the page, `persistent`, `close-on-back`, and `content-props`. To keep a modal open on the `Esc` key and outside clicks, use the [`close-explicitly`](configuration.md#close-explicitly) prop instead of `persistent`. A `content-class` you pass is added to the `im-modal-dialog` and `im-slideover-dialog` classes.

## Part Classes

To add classes to one part of a modal, such as its body or title, you may pass a map of classes to the `part-classes` prop. The classes are added to the classes of the part, so use Vuetify's utility classes or your own:

```vue
<template>
    <ModalLink
        href="/users/create"
        :part-classes="{ body: 'pa-8', title: 'text-headline-small' }"
    >
        Create User
    </ModalLink>
</template>
```

Like the other [modal props](configuration.md#available-props), you may also pass it to the `Modal` component or in the `config` option of the `visitModal` function.

### Available Parts

The `part-classes` prop takes the following parts:

| Part | Element |
| --- | --- |
| `panel` | The card |
| `header` | The [header](modal-layout.md#header-and-footer) around the title and description, a `v-card-item` |
| `title` | The [title](basic-usage.md#title-and-description) of the modal, a `v-card-title` |
| `description` | The description of the modal, a `v-card-subtitle` |
| `body` | The element around the content of the modal, a `v-card-text` |
| `footer` | The footer of the modal, a `v-card-actions` |
| `closeButton` | The close button |
| `sheetHandle` | The grab handle at the top of a [bottom sheet](configuration.md#sheet-below) |

The `header`, `title`, `description`, and `footer` parts also style the `ModalHeader`, `ModalTitle`, `ModalDescription`, and `ModalFooter` components you render yourself.

### Merging Part Classes

The part classes of the configuration, the `Modal` component, and the link or visit merge by part. A part set on the link replaces the classes the component or the configuration sets for the same part, while their other parts stay.

### Every Modal

To set the part classes of every modal or every slideover, pass them to the `putConfig` function:

```js
import { putConfig } from '@inertia-vuetify/modal'

putConfig('modal.partClasses', {
    body: 'pa-6',
    title: 'text-headline-small',
})

putConfig('slideover.partClasses', {
    body: 'pa-6',
})
```

### Server-Side Part Classes

On the server, the `partClasses` method of `ModalConfig` sets the classes of several parts. A part may also take a list of classes:

```php
use InertiaUI\Modal\ModalConfig;

$config = ModalConfig::make()->partClasses([
    'body' => 'pa-8',
    'title' => ['text-headline-small', 'font-weight-bold'],
]);
```

The `partClass` method sets one part. Calling it again for the same part replaces its classes, and `null` removes them, so the frontend's part classes apply:

```php
use InertiaUI\Modal\ModalConfig;

$config = ModalConfig::make()
    ->partClass('body', 'pa-8')
    ->partClass('title', null);
```

## Animations

A centered modal opens with Vuetify's dialog transition, which grows the dialog out of the element that opened it. A fullscreen modal slides up from the bottom. A slideover slides in from its edge, and a [bottom sheet](configuration.md#sheet-below) slides up from the bottom. For users who prefer reduced motion, slideovers and sheets fade instead of sliding.

A dialog bounces once the `Esc` key, a click outside, or a swipe doesn't close its modal. See [Prevented Closes](close-modal.md#prevented-closes).

To run code once a modal has finished its enter animation, such as drawing a chart that needs the final size of the card, listen to the [`after-enter`](basic-usage.md#modal-events) event. The `after-leave` event fires once the leave animation has finished and the modal has left the page.

## Stacked Modals

Only the top modal has a scrim, so stacking modals doesn't darken the page further. While another modal is open on top of a modal, the modal beneath takes its [stack style](configuration.md#stack), which the package sets as inline styles on the content element of its dialog: `scale`, `translate`, `filter`, and `opacity`. The element moves to its stacked look and back over 400 milliseconds, or at once for users who prefer reduced motion.

The card of each modal has a `data-stack` attribute with its stack style. While other modals are open on top of it, the card also has a `data-stack-depth` attribute with their number. You may use both in your own CSS:

```css
.im-modal-content[data-stack-depth] {
    outline: 1px solid rgb(var(--v-theme-primary));
}
```

Modals use the `im-modal-content` class and slideovers use the `im-slideover-content` class, so a style for both selects both classes.

## Available Classes

The elements of a modal have their own class names, so you may target them in your CSS. All classes have the `im-` prefix to avoid conflicts with your own classes. Vuetify renders dialogs outside your component tree, so target the classes from global styles, not scoped ones:

| Class | Description |
| --- | --- |
| `im-modal-dialog` | The content element of the dialog of a modal |
| `im-slideover-dialog` | The content element of the dialog of a slideover |
| `im-slideover-left`, `im-slideover-top`, `im-slideover-bottom` | Added to the content element of a slideover on that side, and `im-slideover-bottom` to a slideover that shows as a [bottom sheet](configuration.md#sheet-below) |
| `im-modal-wrapper`, `im-modal-content` | The card of a modal |
| `im-modal-header` | The [header](modal-layout.md#header-and-footer) of the modal |
| `im-modal-title` | The [title](basic-usage.md#title-and-description) of the modal |
| `im-modal-description` | The description of the modal |
| `im-modal-body` | The element around the content of the modal |
| `im-modal-footer` | The footer of the modal |
| `im-slideover-wrapper`, `im-slideover-content` | The card of a slideover |
| `im-slideover-header` | The header of the slideover |
| `im-slideover-title` | The title of the slideover |
| `im-slideover-description` | The description of the slideover |
| `im-slideover-body` | The element around the content of the slideover |
| `im-slideover-footer` | The footer of the slideover |
| `im-sheet-handle` | The grab handle at the top of a [bottom sheet](configuration.md#sheet-below) |
| `im-close-button` | The close button |
| `im-loading` | The `v-skeleton-loader` in the body of the default [loading panel](configuration.md#loading-panel) |
| `im-alert-dialog-action`, `im-alert-dialog-cancel` | The buttons of the [confirm and alert dialogs](confirm-dialogs.md) |
| `im-skeleton` | The default [skeleton](base-route-url.md#skeleton) beneath a modal you open with its URL |

The overlay element of the dialog, Vuetify's `v-overlay`, has `data-inertiaui-modal-id` and `data-inertiaui-modal-index` attributes, and the `role` attribute with the modal's [role](configuration.md#role). While the modal has a title or description, its `aria-labelledby` and `aria-describedby` attributes point to them. A covered modal has `aria-hidden="true"`. The card has a `data-inertiaui-modal-entered` attribute, which turns `true` once the enter animation has finished, and the `data-stack` and `data-stack-depth` attributes of [stacked modals](#stacked-modals).
