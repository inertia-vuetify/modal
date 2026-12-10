import '@mdi/font/css/materialdesignicons.css';
import 'vuetify/styles';

import { withModal } from '@inertia-vuetify/modal';
import { createInertiaApp } from '@inertiajs/vue3';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import type { DefineComponent } from 'vue';
import { createVuetify } from 'vuetify';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    resolve: (name) => resolvePageComponent(`./pages/${name}.vue`, import.meta.glob<DefineComponent>('./pages/**/*.vue')),
    withApp(app, options) {
        app.use(createVuetify());
        withModal(app, options);
    },
    progress: {
        color: '#4B5563',
    },
});
