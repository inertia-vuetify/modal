import type { Page } from '@inertiajs/core'
import { App } from '@inertiajs/vue3'
import { describe, expect, it } from 'vitest'
import { createSSRApp, defineComponent, h, type Component } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { createVuetify } from 'vuetify'
import { Modal, withModal } from '../../src'

const Users = defineComponent({ render: () => h('main', 'Users page') })
const CreateUser = defineComponent({ render: () => h(Modal, { title: 'Create user' }, () => 'Form') })

function render(component: Component, props: Record<string, unknown> = {}) {
    const initialPage = { component: 'Page', url: '/users', version: '1', flash: {}, props: { errors: {}, ...props } } as Page
    const app = createSSRApp({
        render: () => h(App as Component, { initialPage, initialComponent: component, resolveComponent: () => component }),
    })

    app.use(createVuetify())
    withModal(app)

    return renderToString(app)
}

describe('server-side rendering', () => {
    it('renders the page of an app set up with withModal', async () => {
        expect(await render(Users)).toContain('Users page')
    })

    it('renders the skeleton for a modal page, which opens in the browser', async () => {
        const html = await render(CreateUser, { _inertiaui_modal: { baseUrl: '/users', replace: false } })

        expect(html).toContain('im-skeleton')
        expect(html).not.toContain('Form')
    })
})
