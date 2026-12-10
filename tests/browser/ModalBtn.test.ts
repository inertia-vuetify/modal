import { afterEach, describe, expect, it, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { defineComponent, h } from 'vue'
import { Modal, ModalBtn } from '../../src'
import { mountModals, reset, route, stack } from './helpers'

afterEach(reset)

type Slots = { default?: (props: { loading: boolean }) => string }

function mountButton(href: string, props: Record<string, unknown> = {}, slots: Slots = { default: () => 'Open' }) {
    mountModals([{ name: 'test' }], { extra: () => h(ModalBtn, { href, color: 'primary', ...props }, slots) })

    return document.querySelector<HTMLAnchorElement>('a.v-btn')!
}

describe('ModalBtn', () => {
    it('renders a Vuetify button link that opens the modal with its config', async () => {
        const button = mountButton('#test', { maxWidth: 'xl' })
        expect(button.getAttribute('href')).toBe('#test')
        expect(button.classList).toContain('bg-primary')

        await userEvent.click(button)
        await vi.waitFor(() => expect(stack.value.at(-1)?.isOpen).toBe(true))
        expect(stack.value[0].config.maxWidth).toBe('xl')
    })

    it('renders the text prop when there is no slot', () => {
        expect(mountButton('#test', { text: 'Label' }, {}).textContent).toBe('Label')
    })

    it('renders the icon prop when there is no slot', () => {
        expect(mountButton('#test', { icon: '$plus' }, {}).querySelector('.v-icon')).toBeTruthy()
    })

    it('leaves modified clicks to the browser', async () => {
        route('/users/create', defineComponent({ render: () => h(Modal, null, () => 'Create') }))
        const button = mountButton('/users/create')
        // Keeps the browser from opening the new tab, after the button saw the click.
        document.addEventListener('click', (event) => event.preventDefault(), { once: true })

        await userEvent.click(button, { modifiers: ['ControlOrMeta'] })
        await new Promise((resolve) => setTimeout(resolve, 200))
        expect(stack.value).toHaveLength(0)
    })

    it('shows a loading state while the modal request runs and hands it to the slot', async () => {
        route('/slow', defineComponent({ render: () => h(Modal, null, () => 'Slow') }), { delay: 200 })
        const button = mountButton('/slow', {}, { default: ({ loading }) => (loading ? 'Opening' : 'Open') })
        const states: [boolean, string][] = []
        new MutationObserver(() => states.push([button.classList.contains('v-btn--loading'), button.textContent!])).observe(button, {
            attributeFilter: ['class'],
        })

        await userEvent.click(button)
        await vi.waitFor(() =>
            expect(states).toEqual([
                [true, 'Opening'],
                [false, 'Open'],
            ]),
        )
    })
})
