import { afterEach, describe, expect, it, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { defineComponent, h } from 'vue'
import { Modal, visitModal } from '../../src'
import { closeAll, content, entered, expectClosed, mountModals, open, overlay, requests, reset, route, stack } from './helpers'

afterEach(reset)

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
