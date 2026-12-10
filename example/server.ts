import { HttpCancelledError, type HttpClient, type Page } from '@inertiajs/core'
import { http } from '@inertiajs/vue3'

// Stands in for a Laravel app with the inertiaui/modal package, so the demo runs as a static site.
// Responses mirror what Laravel sends, including the redirects and flash data after form submissions.

export interface User {
    id: number
    name: string
    email: string
    role: string
}

export interface Role {
    name: string
    description: string
}

type Props = Record<string, unknown>
type Errors = Record<string, string>

interface Route {
    component: string
    props?: Props
    deferred?: Record<string, () => Promise<unknown>>
    /** Makes it a modal route that renders over this URL when visited directly, like `Inertia::modal()->baseRoute()`. */
    baseUrl?: string
    /** Like `Inertia::modal()->replace()`: the modal takes the place of the top modal. */
    replace?: boolean
}

const version = '1'
const latency = 300

// What a redirect carries to the next response, like Laravel's session.
let session: { errors: Errors; flash: Props } = { errors: {}, flash: {} }

const roles: Role[] = [
    { name: 'Admin', description: 'Manages users and settings' },
    { name: 'Editor', description: 'Creates and edits content' },
    { name: 'Viewer', description: 'Reads content' },
]

const users: User[] = [
    { id: 1, name: 'Ada Lovelace', email: 'ada@example.com', role: 'Admin' },
    { id: 2, name: 'Grace Hopper', email: 'grace@example.com', role: 'Editor' },
    { id: 3, name: 'Alan Turing', email: 'alan@example.com', role: 'Viewer' },
]

const modal = (component: string, props: Props = {}, deferred?: Route['deferred']): Route => ({ component, props, deferred, baseUrl: '/' })

const findUser = (id: number) => users.find((user) => user.id === id)

const pages: Record<string, (id: number) => Route | undefined> = {
    '/': () => ({ component: 'Home', props: { users } }),
    '/users/create': () => modal('UserForm'),
    '/users/{id}/edit': (id) => {
        const user = findUser(id)
        return user && modal('UserForm', { user })
    },
    '/roles': () => modal('PickRole', { roles }),
    '/stats': () =>
        modal(
            'Stats',
            { total: users.length, time: new Date().toLocaleTimeString() },
            {
                breakdown: async () => {
                    await sleep(1000)
                    return roles.map(({ name }) => ({ role: name, count: users.filter((user) => user.role === name).length }))
                },
            },
        ),
    '/preview': () => modal('Preview'),
    '/terms': () => modal('Terms'),
}

const actions: Record<string, (id: number, data: Partial<User>) => Errors> = {
    'POST /users': (_id, data) => saveUser(data),
    'PUT /users/{id}': (id, data) => saveUser(data, findUser(id)),
}

function saveUser(data: Partial<User>, user?: User): Errors {
    const errors: Errors = {}

    if (!data.name?.trim()) {
        errors.name = 'The name field is required.'
    }

    if (!data.email?.trim()) {
        errors.email = 'The email field is required.'
    } else if (!/^\S+@\S+\.\S+$/.test(data.email)) {
        errors.email = 'The email field must be a valid email address.'
    } else if (users.some(({ id, email }) => email === data.email && id !== user?.id)) {
        errors.email = 'The email has already been taken.'
    }

    if (!Object.keys(errors).length) {
        const values = { name: data.name!, email: data.email!, role: data.role ?? 'Viewer' }

        if (user) {
            Object.assign(user, values)
        } else {
            users.push({ id: Math.max(0, ...users.map(({ id }) => id)) + 1, ...values })
        }
    }

    return errors
}

function dispatch<T>(table: Record<string, (id: number, data: Partial<User>) => T>, key: string, data: Partial<User> = {}): T | undefined {
    for (const [pattern, handler] of Object.entries(table)) {
        const match = key.match(new RegExp(`^${pattern.replace('{id}', '(\\d+)')}$`))

        if (match) {
            return handler(Number(match[1]), data)
        }
    }
}

function sleep(ms: number, signal?: AbortSignal): Promise<void> {
    return new Promise((resolve, reject) => {
        const timeout = setTimeout(resolve, ms)

        signal?.addEventListener('abort', () => {
            clearTimeout(timeout)
            reject(new HttpCancelledError())
        })
    })
}

const path = (url: string | undefined) => (url ? new URL(url, location.href).pathname : undefined)

async function render(url: URL, headers: Record<string, string>): Promise<Props> {
    // Unknown URLs, like a created user's after a reload resets the data, land on the home page.
    const route = dispatch(pages, url.pathname) ?? pages['/'](0)!
    const deferred = route.deferred ?? {}
    const only = headers['x-inertia-partial-component'] === route.component ? headers['x-inertia-partial-data']?.split(',') : undefined
    const props: Props = { errors: session.errors, ...route.props }

    for (const key of only ?? []) {
        if (deferred[key]) {
            props[key] = await deferred[key]()
        }
    }

    if (route.baseUrl && !only) {
        // The page beneath the modal: the base of the open modals, the page the request came from, or the base route.
        const candidates = [
            path(headers['x-inertiaui-modal-base-url']),
            headers['x-inertia'] ? location.pathname : undefined,
            route.baseUrl,
        ]

        props._inertiaui_modal = {
            baseUrl: candidates.find((candidate) => candidate && candidate !== url.pathname),
            replace: !!route.replace,
        }
    }

    const page = {
        component: route.component,
        props: only ? Object.fromEntries(Object.entries(props).filter(([key]) => key === 'errors' || only.includes(key))) : props,
        url: url.pathname + url.search,
        version,
        flash: session.flash,
        deferredProps: !only && Object.keys(deferred).length ? { default: Object.keys(deferred) } : undefined,
    }

    session = { errors: {}, flash: {} }

    return page
}

async function handle(method: string, url: URL, headers: Record<string, string>, data: unknown): Promise<Props> {
    if (method === 'get') {
        return render(url, headers)
    }

    const errors = dispatch(actions, `${method.toUpperCase()} ${url.pathname}`, data as Partial<User>) ?? {}

    // Failed validation redirects back with the errors, and a save with `back()->closeModal()`.
    session = Object.keys(errors).length ? { errors, flash: {} } : { errors: {}, flash: { _inertiaui_modal_close: 'top' } }

    // With modals open, back() leads to the page beneath them.
    return render(new URL(headers['x-inertiaui-modal-base-url'] || location.href, location.href), headers)
}

export const server: HttpClient = {
    async request(config) {
        const { method, url, headers = {}, data, signal } = await http.processRequest(config)
        const lowercaseHeaders = Object.fromEntries(Object.entries(headers).map(([key, value]) => [key.toLowerCase(), String(value)]))

        await sleep(latency, signal)
        const page = await handle(method, new URL(url, location.href), lowercaseHeaders, data)

        return http.processResponse({ status: 200, data: JSON.stringify(page), headers: { 'x-inertia': 'true' } })
    },
}

/** The page a full page load would embed in its HTML. */
export async function initialPage(): Promise<Page> {
    return JSON.parse(JSON.stringify(await render(new URL(location.href), {})))
}
