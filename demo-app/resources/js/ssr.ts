import { withModal } from '@inertia-vuetify/modal';
import { createInertiaApp } from '@inertiajs/vue3';
import createServer from '@inertiajs/vue3/server';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import type { DefineComponent } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { createVuetify } from 'vuetify';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

// On the server, createInertiaApp() resolves to a function that renders a page.
const render = await createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    resolve: (name) => resolvePageComponent(`./pages/${name}.vue`, import.meta.glob<DefineComponent>('./pages/**/*.vue')),
    withApp(app, options) {
        app.use(createVuetify({ ssr: true }));
        withModal(app, options);
    },
});

if (render) {
    createServer((page) => render(page, renderToString), { cluster: true });
}
