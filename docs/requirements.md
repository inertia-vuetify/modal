# Requirements

The package builds on Inertia Modal 4.x, which requires Inertia.js 3.11 or later.

## Backend

On the server, the package works with the [`inertiaui/modal`](https://github.com/inertiaui/modal) Laravel package, version 4. It requires:

- PHP 8.3+
- Laravel 12 or Laravel 13
- Inertia Laravel 3.8+

## Frontend

The package has the following peer dependencies:

- Vue 3.5+
- Vuetify 4.2+
- `@inertiajs/vue3` and `@inertiajs/core` 3.11+

It installs `@inertiaui/modal-vue` 4.1.0 or later as its own dependency. Tailwind CSS is not required.

## TypeScript Support

The package includes TypeScript type definitions and ships as an ES module only. It exports the types of the original package along with its own components:

```ts
import type { BeforeCloseEvent, ModalConfig, ModalTypeConfig, VisitOptions } from '@inertia-vuetify/modal'
```

The `ModalInstance` type describes the modal that `visitModal` resolves to. The `HeadlessModalSlotProps` type describes the slot props of `Modal` and `HeadlessModal`, and `ModalRef` what their ref exposes.
