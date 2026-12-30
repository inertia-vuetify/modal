import { afterEach, describe, expect, it, vi } from 'vitest'
import { page as browser, userEvent } from 'vitest/browser'
import { defineComponent } from 'vue'
import { alert, confirm, putConfig, resetConfig, useModal } from '../../src'
import { entered, expectClosed, expectStaysOpen, mountModal, mountModals, open, overlay, requests, reset, stack } from './helpers'

afterEach(reset)

const dialog = async () => {
    await vi.waitFor(() => expect(stack.value.at(-1)?.isOpen).toBe(true))
    await entered(stack.value.at(-1)!)

    return overlay()
}

const click = (selector: string) => userEvent.click(overlay().querySelector(selector)!)
const clickScrim = () => userEvent.click(overlay().querySelector('.v-overlay__scrim')!, { position: { x: 5, y: 5 } })

describe('confirm', () => {
    it('asks in a Vuetify alert dialog and focuses cancel', async () => {
        mountModals()
        const answer = confirm({
            title: 'Delete the user?',
            description: 'This cannot be undone.',
            confirmText: 'Delete',
            variant: 'destructive',
        })
        const el = await dialog()

        expect(el.getAttribute('role')).toBe('alertdialog')
        expect(document.getElementById(el.getAttribute('aria-labelledby')!)!.textContent).toBe('Delete the user?')
        expect(document.getElementById(el.getAttribute('aria-describedby')!)!.textContent).toBe('This cannot be undone.')
        expect(el.querySelector('.im-alert-dialog-action')!.textContent).toBe('Delete')
        expect(el.querySelector('.im-alert-dialog-action')!.classList).toContain('bg-error')
        expect(el.querySelector('.im-alert-dialog-cancel')!.textContent).toBe('Cancel')
        expect(document.activeElement).toBe(el.querySelector('.im-alert-dialog-cancel'))
        expect(el.querySelector('.im-close-button')).toBeNull()

        await click('.im-alert-dialog-action')
        expect(await answer).toBe(true)
        await expectClosed()
    })

    it.each([
        ['cancel', () => click('.im-alert-dialog-cancel')],
        ['Escape', () => userEvent.keyboard('{Escape}')],
    ])('resolves to false on %s', async (_name, dismiss) => {
        mountModals()
        const answer = confirm('Sure?')
        await dialog()

        await dismiss()
        expect(await answer).toBe(false)
        await expectClosed()
    })

    it('takes the button texts from the config', async () => {
        putConfig('confirmText', 'Yes')
        putConfig('cancelText', 'No')
        mountModals()
        confirm('Sure?')
        const el = await dialog()

        expect(el.querySelector('.im-alert-dialog-action')!.textContent).toBe('Yes')
        expect(el.querySelector('.im-alert-dialog-cancel')!.textContent).toBe('No')
    })
})

describe('long button texts', () => {
    it('stack inside the card on a phone', async () => {
        await browser.viewport(390, 844)
        mountModals()
        confirm({ title: 'Transfer?', confirmText: 'Transfer the ownership', cancelText: 'Keep the ownership for now' })
        const el = await dialog()
        const card = el.querySelector('.v-card')!.getBoundingClientRect()
        const [cancel, action] = ['cancel', 'action'].map((name) => el.querySelector(`.im-alert-dialog-${name}`)!.getBoundingClientRect())

        expect(cancel.left).toBeGreaterThanOrEqual(card.left)
        expect(action.top).toBeGreaterThanOrEqual(cancel.bottom)
        expect(action.right).toBe(cancel.right)
    })
})

describe('the padding of the footer', () => {
    it.each([
        ['ends the buttons on the edge of the title', undefined, 24],
        ['is left to the part classes of the app', 'pa-2', 8],
    ])('%s', async (_name, footer, inset) => {
        putConfig('modal.partClasses', footer ? { footer } : {})
        mountModals()
        confirm('Sure?')
        const el = await dialog()
        const right = (selector: string) => el.querySelector(selector)!.getBoundingClientRect().right

        expect(right('.v-card') - right('.im-alert-dialog-action')).toBe(inset)
    })
})

describe('a reload on close for every modal', () => {
    it.each([
        ['cancelling a confirm', () => confirm('Sure?'), () => click('.im-alert-dialog-cancel')],
        ['pressing Escape', () => confirm('Sure?'), () => userEvent.keyboard('{Escape}')],
        ['clicking the scrim', () => confirm('Sure?'), clickScrim],
        ['confirming', () => confirm('Sure?'), () => click('.im-alert-dialog-action')],
        ['dismissing an alert', () => alert('Saved'), () => click('.im-alert-dialog-action')],
    ])('does not run after %s', async (_name, ask, close) => {
        putConfig('reloadOnClose', true)
        mountModals()
        const answer = ask()
        await dialog()

        await close()
        await answer
        await expectClosed()
        expect(requests).toHaveLength(0)
    })
})

describe('alert', () => {
    it('tells in a dialog with one button and resolves once dismissed', async () => {
        mountModals()
        const done = vi.fn()
        alert({ title: 'Saved', okText: 'Got it' }).then(done)
        const el = await dialog()

        expect(el.querySelector('.im-alert-dialog-cancel')).toBeNull()
        expect(el.querySelector('.im-alert-dialog-action')!.textContent).toBe('Got it')
        expect(document.activeElement).toBe(el.querySelector('.im-alert-dialog-action'))
        expect(done).not.toHaveBeenCalled()

        await click('.im-alert-dialog-action')
        await expectClosed()
        expect(done).toHaveBeenCalled()
    })
})

describe('guards', () => {
    const Guarded = defineComponent({
        setup() {
            useModal()!.guard(() => true, 'Discard your changes?')

            return () => 'Guarded'
        },
    })

    const escapeGuarded = async () => {
        mountModal({ content: Guarded })
        const modal = await open()
        await userEvent.keyboard('{Escape}')

        return modal
    }

    it.each([
        ['at first', () => {}],
        ['after a reset', () => resetConfig()],
        ['after the config was replaced', () => putConfig({ type: 'modal' })],
    ])('ask in the Vuetify dialog %s', async (_name, configure) => {
        configure()
        const modal = await escapeGuarded()
        await vi.waitFor(() => expect(stack.value).toHaveLength(2))
        const el = await dialog()

        expect(el.getAttribute('role')).toBe('alertdialog')
        expect(el.querySelector('.v-card-title')!.textContent).toBe('Discard your changes?')

        await click('.im-alert-dialog-cancel')
        await vi.waitFor(() => expect(stack.value).toHaveLength(1))
        await expectStaysOpen()

        await userEvent.keyboard('{Escape}')
        await dialog()
        await click('.im-alert-dialog-action')
        await expectClosed()
        expect((await modal.closed).reason).toBe('escape')
    })

    it('ask with the confirm callback of the app when it sets one', async () => {
        const ask = vi.fn(() => true)
        putConfig('confirm', ask)
        await escapeGuarded()

        await expectClosed()
        expect(ask).toHaveBeenCalledWith('Discard your changes?', expect.anything())
    })
})
