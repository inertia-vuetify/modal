import 'vuetify/styles'
import { setupProgress, type HttpClient, type Page } from '@inertiajs/core'
import { App, http, router } from '@inertiajs/vue3'
import { mount, type VueWrapper } from '@vue/test-utils'
import { expect, vi } from 'vitest'
import { page as browser } from 'vitest/browser'
import { defineComponent, h, type Component, type VNode } from 'vue'
import { createVuetify, type VuetifyOptions } from 'vuetify'
import { Modal, ModalRoot, resetConfig, useModalStack, visitModal, type HeadlessModalSlotProps, type ModalInstance } from '../../src'

export const { stack, closeAll } = useModalStack()

type Slot = () => VNode | VNode[] | string

export interface ModalSpec extends Record<string, unknown> {
    content?: string | Component
    slot?: (props: HeadlessModalSlotProps) => VNode | VNode[]
    header?: Slot
    footer?: Slot
}

interface Response {
    component: string
    props?: Record<string, unknown>
    /** Null makes it a page instead of a modal. */
    baseUrl?: string | null
    delay?: number
}

/** The routes of the fake server: a modal page per URL, like `Inertia::modal()->baseUrl()` responds. */
export const routes: Record<string, Response> = {}

/** The components the routes render, by name. */
export const pages: Record<string, Component> = {}

export const requests: { url: string; method: string; headers: Record<string, string> }[] = []

let wrapper: VueWrapper | undefined

/** The URL the test page loaded at, which navigate modals change. */
const home = location.href

// Like createInertiaApp() does by default. Without it, a modal request slower than the progress delay fails.
setupProgress()

const Home = defineComponent({ name: 'Home', render: () => h('button', { id: 'opener' }, 'Home') })

const toPage = (url: string, { component, props = {}, baseUrl = '/' }: Response): Page =>
    ({
        component,
        url,
        version: '1',
        flash: {},
        props: { errors: {}, ...props, ...(baseUrl === null ? {} : { _inertiaui_modal: { baseUrl, replace: false } }) },
    }) as Page

const server: HttpClient = {
    async request(config) {
        const url = new URL(config.url, location.href)
        const response = routes[url.pathname]
        const headers: Record<string, string> = response ? { 'x-inertia': 'true' } : {}

        requests.push({ url: url.pathname + url.search, method: config.method, headers: config.headers as Record<string, string> })
        await new Promise((resolve) => setTimeout(resolve, response?.delay ?? 0))

        return { status: response ? 200 : 404, data: response ? JSON.stringify(toPage(url.pathname + url.search, response)) : '', headers }
    },
}

const render = (body: string | Component) => (typeof body === 'string' ? body : h(body))

interface MountOptions {
    vuetify?: VuetifyOptions
    /** The page the app starts on, such as a modal page for a direct visit. Defaults to the home page. */
    initial?: Response
    extra?: Slot
}

/** Mounts an Inertia app with the modal stack, with the given local modals beside it. */
export function mountModals(modals: ModalSpec[] = [], { vuetify = {}, initial = routes['/'], extra = () => [] }: MountOptions = {}) {
    const app = document.createElement('div')
    app.id = 'app'
    document.body.append(app)
    http.setClient(server)

    wrapper = mount(
        () => [
            h(ModalRoot, () =>
                h(App as Component, {
                    initialPage: toPage(location.pathname + location.search, initial),
                    initialComponent: pages[initial.component],
                    resolveComponent: (name: string) => pages[name],
                }),
            ),
            ...modals.map(({ content: body = 'Modal body', slot, header, footer, ...props }) =>
                h(Modal, props, { default: slot ?? (() => render(body)), ...(header ? { header } : {}), ...(footer ? { footer } : {}) }),
            ),
            extra(),
        ],
        { attachTo: app, global: { plugins: [createVuetify(vuetify)], stubs: { transition: false } } },
    )

    return wrapper
}

export function mountModal(props: ModalSpec = {}, options?: MountOptions) {
    return mountModals([{ name: 'test', ...props }], options)
}

/** Registers a modal page for a URL of the fake server. */
export function route(url: string, component: Component, response: Omit<Response, 'component'> = {}) {
    const name = `Page${Object.keys(routes).length}`

    pages[name] = component

    return (routes[url] = { component: name, ...response })
}

function routeHome() {
    route('/', Home, { baseUrl: null })
}

routeHome()

export function overlay(id = stack.value.at(-1)?.id): HTMLElement {
    return document.querySelector(`.v-overlay[data-inertiaui-modal-id="${id}"]`) as HTMLElement
}

export function content(id?: string): HTMLElement {
    return overlay(id).querySelector('.v-overlay__content') as HTMLElement
}

export async function entered(modal: ModalInstance) {
    await vi.waitFor(() => expect(overlay(modal.id)?.querySelector('[data-inertiaui-modal-entered="true"]')).toBeTruthy(), {
        timeout: 2000,
    })

    return modal
}

/** Opens a local modal by name, or a routed one by URL, and waits for its enter transition. */
export async function open(href = '#test', options: Parameters<typeof visitModal>[1] = {}) {
    return entered(await visitModal(href, options))
}

export async function expectClosed() {
    await vi.waitFor(() => expect(stack.value).toHaveLength(0), { timeout: 2000 })
    expect(document.querySelector('.v-overlay')).toBeNull()
}

export async function expectStaysOpen() {
    await new Promise((resolve) => setTimeout(resolve, 300))
    expect(stack.value.at(-1)?.isOpen).toBe(true)
}

export async function reset() {
    vi.restoreAllMocks()
    // A visit that finishes after the routes are gone would render a missing page.
    router.cancelAll()
    closeAll(true)
    wrapper?.unmount()
    history.replaceState(null, '', home)
    wrapper = undefined
    resetConfig()
    requests.length = 0

    for (const registry of [routes, pages]) {
        Object.keys(registry).forEach((key) => delete registry[key])
    }

    routeHome()

    document.body.innerHTML = ''
    await browser.viewport(1280, 800)
}
