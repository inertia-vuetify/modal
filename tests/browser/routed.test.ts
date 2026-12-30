import { afterEach, describe, expect, it, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { defineComponent, h, nextTick } from 'vue'
import { Modal, useModalStack, visitModal } from '../../src'
import { closeAll, content, entered, expectClosed, mountModals, open, overlay, requests, reset, route, routes, stack } from './helpers'

afterEach(reset)

const rect = (selector: string) => overlay().querySelector(selector)!.getBoundingClientRect()

const Page = (text: string) => defineComponent({ render: () => h(Modal, null, () => text) })

describe('routed modals', () => {
    it('opens a modal page from the server', async () => {
        route('/users/create', Page('Create user'))
        mountModals()
        const modal = await open('/users/create')

        expect(requests.at(-1)?.headers['X-InertiaUI-Modal']).toBeTruthy()
        expect(content(modal.id).textContent).toContain('Create user')

        closeAll()
        await expectClosed()
    })

    it('lays the loading panel of an instant modal out like a modal with a title', async () => {
        route('/slow', Page('Loaded'), { delay: 2000 })
        mountModals()
        visitModal('/slow', { instant: true }).catch(() => {})
        await vi.waitFor(() => expect(document.querySelector('.im-loading')).toBeTruthy())
        await entered(stack.value[0])

        const [title, text] = ['heading', 'text'].map((bone) => rect(`.v-skeleton-loader__${bone}`))

        // The close button sits beside the title, and both skeletons start where the content will.
        expect(rect('.im-modal-header').bottom).toBeGreaterThan(rect('.im-close-button').bottom)
        expect(title.right).toBeLessThan(rect('.im-close-button').left)
        expect([title.left, text.left]).toEqual([rect('.v-card').left + 24, rect('.v-card').left + 24])
    })

    it('swaps the loading panel of an instant modal for its page without a second entrance', async () => {
        route('/slow', Page('Loaded'), { delay: 800 })
        mountModals()
        document.body.style.minHeight = '3000px'

        const onAfterEnter = vi.fn()
        const pending = visitModal('/slow', { instant: true, onAfterEnter })

        await vi.waitFor(() => expect(document.querySelector('.im-loading')).toBeTruthy())
        const loading = await entered(stack.value[0])

        const scrimOpacity = () => Number(getComputedStyle(overlay(loading.id).querySelector('.v-overlay__scrim')!).opacity)
        // The scrim fades in a little longer than the panel.
        await vi.waitFor(() => expect(scrimOpacity()).toBeCloseTo(0.32, 3))
        const opaque = scrimOpacity()

        // Every frame until the page is in: the dialog never goes away, dims again, or animates again.
        const frames: { scrim: number; animations: number; text: string }[] = []
        let sampling = true
        const sample = () => {
            frames.push({
                scrim: overlay(loading.id) ? scrimOpacity() : 0,
                animations: overlay(loading.id) ? content(loading.id).getAnimations().length : 0,
                text: overlay(loading.id)?.textContent ?? '(no dialog)',
            })

            if (sampling) {
                requestAnimationFrame(sample)
            }
        }
        requestAnimationFrame(sample)

        const modal = await pending
        await vi.waitFor(() => expect(content(modal.id).textContent).toContain('Loaded'))
        await new Promise((resolve) => setTimeout(resolve, 500))
        sampling = false

        expect(modal).toBe(loading)
        expect(frames.some((frame) => frame.text.includes('Loaded'))).toBe(true)
        expect(frames.every((frame) => frame.text !== '(no dialog)')).toBe(true)
        expect(Math.min(...frames.map((frame) => frame.scrim))).toBeCloseTo(opaque, 2)
        expect(frames.every((frame) => frame.animations === 0)).toBe(true)
        // Vuetify locks the scroll again a task after the swap, so only the outcome is checked.
        expect(document.documentElement.classList).toContain('v-overlay-scroll-blocked')
        expect(onAfterEnter).toHaveBeenCalledTimes(1)

        modal.close()
        await expectClosed()
    })

    it.each([
        ['does not block the page', { blocking: false }, {}],
        ['has no scrim', {}, { dialogProps: { scrim: false } }],
    ])('swaps the loading panel of an instant modal that %s', async (_name, config, props) => {
        route('/slow', defineComponent({ render: () => h(Modal, props, () => 'Loaded') }), { delay: 600 })
        const onError = vi.fn()
        mountModals().vm.$.appContext.config.errorHandler = onError

        const modal = await visitModal('/slow', { instant: true, config })
        await vi.waitFor(() => expect(content(modal.id).textContent).toContain('Loaded'))
        await entered(modal)

        expect(onError).not.toHaveBeenCalled()
    })
})

describe('reload on close', () => {
    it('reloads the page beneath once the user closes the modal', async () => {
        route('/users/create', defineComponent({ render: () => h(Modal, { reloadOnClose: true }, () => 'Create user') }))
        mountModals()
        await open('/users/create')
        expect(requests).toHaveLength(1)

        await userEvent.keyboard('{Escape}')
        await expectClosed()
        await vi.waitFor(() => expect(requests).toHaveLength(2))
        expect(requests[1].url).toBe(location.pathname + location.search)
    })
})

/** Opens a modal from a button, and another one from a button in the first. */
async function openNested(props = {}) {
    route('/users/1/edit', defineComponent({ render: () => h(Modal, props, () => h('button', { class: 'inside' }, 'Open')) }))
    route('/roles/create', defineComponent({ render: () => h(Modal, null, () => h('input', { class: 'field' })) }))
    mountModals()
    const opener = document.querySelector<HTMLElement>('#opener')!
    opener.focus()
    const parent = await open('/users/1/edit')
    overlay(parent.id).querySelector<HTMLElement>('.inside')!.focus()
    const child = await open('/roles/create')

    return { opener, parent, child }
}

describe('a modal that closes beneath an open one', () => {
    it('leaves the focus in the modal above, which returns it to the first opener', async () => {
        const { opener, parent, child } = await openNested()
        const field = overlay(child.id).querySelector<HTMLElement>('.field')!
        field.focus()
        const onFocusOut = vi.fn()
        field.addEventListener('focusout', onFocusOut)

        // The record of the parent is gone, so the server answers its reload with a 404.
        delete routes['/users/1/edit']
        useModalStack().reloadAll({ closeOnError: [404] })

        expect((await parent.closed).reason).toBe('error')
        await vi.waitFor(() => expect(stack.value).toEqual([child]))
        expect(onFocusOut).not.toHaveBeenCalled()

        await userEvent.keyboard('{Escape}')
        await expectClosed()
        expect(document.activeElement).toBe(opener)
    })

    it('returns the focus to its final focus element when the modal above closes before it has left', async () => {
        const final = document.body.appendChild(Object.assign(document.createElement('button'), { id: 'final' }))
        const { parent, child } = await openNested({ finalFocus: '#final' })

        await parent.closeSelf('error', { force: true })
        await nextTick()
        expect(stack.value).toEqual([parent, child])
        child.close()

        await expectClosed()
        expect(document.activeElement).toBe(final)
    })
})

describe('direct visits', () => {
    it('shows the modal over the skeleton, then over its base page', async () => {
        // The engine keeps the last page across mounts and would show it beneath at once, so the base is another URL.
        const initial = route('/users/create', Page('Create user'), { baseUrl: '/users' })
        route('/users', defineComponent({ render: () => h('button', { id: 'users' }, 'Users') }), { baseUrl: null, delay: 1000 })
        mountModals([], { initial })

        await vi.waitFor(() => expect(stack.value[0]?.isOpen).toBe(true))
        const modal = await entered(stack.value[0])
        expect(document.querySelector('.im-skeleton')).toBeTruthy()
        expect(document.querySelector('#users')).toBeNull()

        await vi.waitFor(() => expect(document.querySelector('#users')).toBeTruthy(), { timeout: 3000 })
        expect(content(modal.id).textContent).toContain('Create user')
        expect(stack.value).toHaveLength(1)

        modal.close()
        await expectClosed()
    })

    it('opens a base page that is itself a modal once the modal above it closes', async () => {
        const initial = route('/users/1/edit', Page('Edit user'), { baseUrl: '/users/1' })
        route('/users/1', Page('Show user'), { delay: 300 })
        mountModals([], { initial })

        await vi.waitFor(() => expect(stack.value).toHaveLength(2), { timeout: 3000 })
        const [show, edit] = stack.value
        expect(content(edit.id).textContent).toContain('Edit user')
        // Vuetify would put a dialog that opens later on top, so the one beneath waits.
        expect(overlay(show.id)).toBeNull()

        await userEvent.keyboard('{Escape}')
        await vi.waitFor(() => expect(stack.value).toHaveLength(1))
        await entered(show)
        expect(content(show.id).textContent).toContain('Show user')

        await userEvent.keyboard('{Escape}')
        await expectClosed()
    })

    it('leaves the stack when every modal closes while one beneath still waits', async () => {
        const initial = route('/users/1/edit', Page('Edit user'), { baseUrl: '/users/1' })
        route('/users/1', Page('Show user'))
        mountModals([], { initial })

        await vi.waitFor(() => expect(stack.value).toHaveLength(2), { timeout: 3000 })
        expect(overlay(stack.value[0].id)).toBeNull()

        closeAll()
        await expectClosed()
    })
})
