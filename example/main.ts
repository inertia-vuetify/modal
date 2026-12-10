import '@mdi/font/css/materialdesignicons.css'
import 'vuetify/styles'
import { createInertiaApp } from '@inertiajs/vue3'
import type { DefineComponent } from 'vue'
import { createVuetify } from 'vuetify'
import { withModal } from '../src'
import { initialPage, server } from './server'

const pages = import.meta.glob<DefineComponent>('./pages/*.vue', { eager: true, import: 'default' })

createInertiaApp({
    page: await initialPage(),
    http: server,
    resolve: (name) => pages[`./pages/${name}.vue`],
    withApp(app, options) {
        app.use(createVuetify({ theme: { defaultTheme: 'system' } }))
        withModal(app, options)
    },
})
