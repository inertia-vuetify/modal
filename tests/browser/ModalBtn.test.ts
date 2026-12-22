import { afterEach, describe, expect, it, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { defineComponent, h, nextTick, ref } from 'vue'
import { Modal, ModalBtn } from '../../src'
import { expectClosed, mountModals, overlay, reset, route, stack } from './helpers'

afterEach(reset)

type Slots = Record<string, (props: { loading: boolean }) => unknown>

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

    it('types the props of the button and the link', () => {
        // Checked by `bun run typecheck`.
        h(ModalBtn, { href: '#test', variant: 'tonal', slideover: true, prefetch: 'hover', onClose: ({ reason }) => reason })
        // @ts-expect-error No variant of v-btn.
        h(ModalBtn, { href: '#test', variant: 'nope' })
        // @ts-expect-error No breakpoint of the modal options.
        h(ModalBtn, { href: '#test', sheetBelow: 'phone' })
    })

    it('renders the text prop when there is no slot', () => {
        expect(mountButton('#test', { text: 'Label' }, {}).textContent).toBe('Label')
    })

    it('hands its other slots to the button', () => {
        const button = mountButton('#test', { text: 'Label' }, { prepend: () => h('i', { class: 'mine' }) })

        expect(button.querySelector('.v-btn__prepend .mine')).toBeTruthy()
        expect(button.textContent).toBe('Label')
    })

    it('asks in a Vuetify dialog before it opens the modal, with the confirm prop', async () => {
        const button = mountButton('#test', { confirm: 'Open it?' })

        await userEvent.click(button)
        await vi.waitFor(() =>
            expect(document.querySelector('.v-overlay--active[role="alertdialog"] .im-alert-dialog-cancel')).toBeTruthy(),
        )
        await userEvent.click(document.querySelector('.im-alert-dialog-cancel')!)
        await vi.waitFor(() => expect(stack.value).toHaveLength(0))

        await userEvent.click(button)
        await vi.waitFor(() => expect(document.querySelector('.v-overlay--active .im-alert-dialog-action')).toBeTruthy())
        await userEvent.click(document.querySelector('.v-overlay--active .im-alert-dialog-action')!)
        await vi.waitFor(() => expect(stack.value.at(-1)?.name).toBe('test'))
    })

    it('renders the icon prop when there is no slot', () => {
        expect(mountButton('#test', { icon: '$plus' }, {}).querySelector('.v-icon')).toBeTruthy()
    })

    it('does not open the modal while it is disabled, and stays the element that gets the focus back', async () => {
        const disabled = ref(false)
        mountModals([{ name: 'test' }], { extra: () => h(ModalBtn, { href: '#test', disabled: disabled.value }, () => 'Open') })
        const button = document.querySelector<HTMLAnchorElement>('a.v-btn')!
        button.focus()

        disabled.value = true
        await nextTick()
        expect(button.tabIndex).toBe(-1)
        expect(button.getAttribute('aria-disabled')).toBe('true')
        const url = location.href
        await userEvent.keyboard('{Enter}')
        await new Promise((resolve) => setTimeout(resolve, 200))
        expect(stack.value).toHaveLength(0)
        expect(location.href).toBe(url)

        disabled.value = false
        await nextTick()
        await userEvent.keyboard('{Enter}')
        await vi.waitFor(() => expect(overlay()?.contains(document.activeElement)).toBe(true))

        disabled.value = true
        await nextTick()
        disabled.value = false
        await nextTick()
        await userEvent.keyboard('{Escape}')
        await expectClosed()
        expect(document.activeElement).toBe(button)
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
