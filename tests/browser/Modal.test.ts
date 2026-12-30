import { afterEach, describe, expect, it, vi } from 'vitest'
import { page as browser, userEvent } from 'vitest/browser'
import { defineComponent, h, ref } from 'vue'
import { VCard } from 'vuetify/components/VCard'
import { VCarousel, VCarouselItem } from 'vuetify/components/VCarousel'
import { VColorPicker } from 'vuetify/components/VColorPicker'
import { VSlider } from 'vuetify/components/VSlider'
import { Modal, ModalLink, ModalTitle, putConfig, useModal, visitModal, type ModalRef } from '../../src'
import { closeAll, content, expectClosed, expectStaysOpen, mountModal, mountModals, open, overlay, reset, stack } from './helpers'

afterEach(reset)

const pressEscape = () => userEvent.keyboard('{Escape}')
const clickBackdrop = (id?: string) => userEvent.click(overlay(id).querySelector('.v-overlay__scrim')!, { position: { x: 5, y: 5 } })
const rect = (el: Element) => el.getBoundingClientRect()
const middle = (el: Element) => (rect(el).top + rect(el).bottom) / 2
const style = (el: Element) => getComputedStyle(el)
const card = (id?: string) => overlay(id).querySelector('.v-card')!
const longContent = { render: () => Array.from({ length: 100 }, (_, i) => h('p', `Line ${i}`)) }
const settled = () => new Promise((resolve) => setTimeout(resolve, 500))

const isFullscreen = () => overlay().classList.contains('v-dialog--fullscreen')

function swipe(distance: number, target: Element = card(), from = 500, axis: 'x' | 'y' = 'y') {
    const touch = (moved: number) =>
        new Touch({ identifier: 1, target, clientX: 200 + (axis === 'x' ? moved : 0), clientY: from + (axis === 'y' ? moved : 0) })
    const [start, end] = [touch(0), touch(distance)]

    target.dispatchEvent(new TouchEvent('touchstart', { touches: [start], changedTouches: [start], bubbles: true }))
    target.dispatchEvent(new TouchEvent('touchend', { changedTouches: [end], bubbles: true }))
}

async function openTwo(stackStyle?: string) {
    mountModals([{ name: 'a' }, { name: 'b', maxWidth: 'sm' }])
    const a = await open('#a', stackStyle ? { config: { stack: stackStyle as 'dim' } } : {})
    const b = await open('#b')
    await settled()

    return [a, b]
}

describe('Modal', () => {
    it('renders the slot in a Vuetify card as a modal dialog', async () => {
        mountModal()
        await open()

        expect(overlay().querySelector('.im-modal-dialog .im-modal-wrapper.v-card .im-modal-body.v-card-text')!.textContent).toBe(
            'Modal body',
        )
        expect(overlay().getAttribute('role')).toBe('dialog')
        expect(overlay().getAttribute('aria-modal')).toBe('true')
        expect(overlay().getAttribute('data-inertiaui-modal-index')).toBe('0')
        expect(overlay().hasAttribute('aria-labelledby')).toBe(false)
    })

    it('hands the slot the modal and its props', async () => {
        mountModal({
            slot: ({ config, index, close }) => h('button', { class: 'inside', onClick: () => close() }, `${index} ${config.maxWidth}`),
        })
        await open('#test', { config: { maxWidth: 'xl' } })

        expect(overlay().querySelector('.inside')!.textContent).toBe('0 xl')
        await userEvent.click(overlay().querySelector('.inside')!)
        await expectClosed()
    })

    it('provides the modal to the content of local modals', async () => {
        const CloseFromInside = defineComponent({
            setup() {
                const modal = useModal()

                return () => h('button', { class: 'inside', onClick: () => modal?.resolve('done') })
            },
        })
        mountModal({ content: CloseFromInside })
        const modal = await open()

        await userEvent.click(overlay().querySelector('.inside')!)
        expect(await modal.closed).toEqual({ reason: 'programmatic', result: 'done' })
        await expectClosed()
    })

    it('exposes the modal on its ref', async () => {
        const modalRef = ref<ModalRef>()
        mountModals([], { extra: () => h(Modal, { name: 'test', ref: modalRef }, () => 'Body') })
        await open()

        expect(modalRef.value!.isOpen).toBe(true)
        expect(modalRef.value!.config!.maxWidth).toBe('lg')
        modalRef.value!.close()
        await expectClosed()
    })

    it('opens from a ModalLink with the config of the link', async () => {
        mountModals([{ name: 'test' }], { extra: () => h(ModalLink, { href: '#test', class: 'link', fullscreen: true }, () => 'Open') })
        await userEvent.click(document.querySelector('.link')!)

        await vi.waitFor(() => expect(overlay()?.classList).toContain('v-dialog--fullscreen'))
    })

    it('cleans up a local modal reopened before its leave transition ends', async () => {
        mountModal()
        const first = await open()

        first.close()
        const second = await open()
        expect(stack.value.map((modal) => modal.id)).toEqual([second.id])

        await pressEscape()
        await expectClosed()
    })

    it('leaves the stack when it closes before its dialog ever opened', async () => {
        mountModal()
        const modal = await visitModal('#test')

        modal.close()
        await expectClosed()
    })
})

describe('closing', () => {
    it.each([
        ['the close button', () => userEvent.click(overlay().querySelector('.im-close-button')!), 'close-button'],
        ['Escape', pressEscape, 'escape'],
        ['a click outside', () => clickBackdrop(), 'outside'],
    ])('closes through %s', async (_name, close, reason) => {
        const onClose = vi.fn()
        mountModal({ onClose })
        const modal = await open()

        await close()

        expect((await modal.closed).reason).toBe(reason)
        expect(onClose).toHaveBeenCalledWith({ reason, result: undefined })
        await expectClosed()
    })

    it('hides the close button when disabled', async () => {
        mountModal({ closeButton: false })
        await open()

        expect(overlay().querySelector('.im-close-button')).toBeNull()
    })

    it('labels the close button with the Vuetify locale unless the config sets one', async () => {
        mountModal({}, { vuetify: { locale: { locale: 'de', messages: { de: { close: 'Schliessen' } } } } })
        await open()
        expect(overlay().querySelector('.im-close-button')!.getAttribute('aria-label')).toBe('Schliessen')
        await pressEscape()
        await expectClosed()

        putConfig('closeLabel', 'Dismiss')
        await open()
        expect(overlay().querySelector('.im-close-button')!.getAttribute('aria-label')).toBe('Dismiss')
    })

    it.each([
        [{ closeExplicitly: true }, pressEscape, { reason: 'escape', preventedBy: 'closeExplicitly' }],
        [{ closeExplicitly: true }, clickBackdrop, { reason: 'outside', preventedBy: 'closeExplicitly' }],
        [{ closeOnEscape: false }, pressEscape, { reason: 'escape', preventedBy: 'closeOnEscape' }],
        [{ closeOnClickOutside: false }, clickBackdrop, { reason: 'outside', preventedBy: 'closeOnClickOutside' }],
    ])('stays open with %o and bounces', async (config, close, event) => {
        const onClosePrevented = vi.fn()
        const animate = vi.spyOn(Element.prototype, 'animate')
        mountModal({ ...config, onClosePrevented })
        await open()
        animate.mockClear()

        await close()

        await expectStaysOpen()
        expect(onClosePrevented).toHaveBeenCalledWith(event)
        expect(animate.mock.contexts).toContain(content())
    })

    it('still closes the other way when only one of Escape and outside clicks is off', async () => {
        mountModal({ closeOnEscape: false })
        await open()
        await clickBackdrop()
        await expectClosed()

        await open('#test', { config: { closeOnEscape: true, closeOnClickOutside: false } })
        await pressEscape()
        await expectClosed()
    })

    it('bounces when a before-close callback keeps the modal open', async () => {
        const onClosePrevented = vi.fn()
        mountModal({ onClosePrevented })
        const modal = await open('#test', { beforeClose: () => false })

        await pressEscape()
        await expectStaysOpen()
        expect(onClosePrevented).toHaveBeenCalledWith({ reason: 'escape', preventedBy: 'beforeClose' })

        modal.close('programmatic', { force: true })
        await expectClosed()
    })

    it('asks a slow before-close callback once per attempt, however often Escape or the close button is pressed', async () => {
        mountModal()
        const modal = await open()
        const callback = vi.fn(() => new Promise<boolean>((resolve) => setTimeout(() => resolve(false), 50)))
        modal.onBeforeClose(callback)

        await pressEscape()
        await pressEscape()
        await new Promise((resolve) => setTimeout(resolve, 150))

        expect(callback).toHaveBeenCalledTimes(1)

        const button = overlay().querySelector<HTMLElement>('.im-close-button')!
        button.click()
        button.click()
        await new Promise((resolve) => setTimeout(resolve, 150))

        expect(callback).toHaveBeenCalledTimes(2)
    })

    it('keeps the modal beneath open on Escape and on clicks in the top modal', async () => {
        mountModals([{ name: 'a' }, { name: 'b', content: () => h('button', { class: 'inside' }, 'Inside') }])
        const a = await open('#a')
        const b = await open('#b')

        await userEvent.click(overlay(b.id).querySelector('.inside')!)
        await expectStaysOpen()
        expect(a.isOpen).toBe(true)

        await pressEscape()
        await vi.waitFor(() => expect(stack.value).toHaveLength(1))
        expect(a.isOpen).toBe(true)

        await pressEscape()
        await expectClosed()
    })
})

describe('header and footer', () => {
    it('names and describes the dialog with the title and description', async () => {
        mountModal({
            title: 'Edit user',
            description: 'Change the name',
            header: () => h('span', { class: 'extra' }),
            footer: () => h('button', { class: 'save' }),
        })
        await open()

        const header = overlay().querySelector('.im-modal-header.v-card-item')!
        expect(document.getElementById(overlay().getAttribute('aria-labelledby')!)!.textContent).toBe('Edit user')
        expect(document.getElementById(overlay().getAttribute('aria-describedby')!)!.textContent).toBe('Change the name')
        expect(header.querySelector('.im-modal-title.v-card-title')).toBeTruthy()
        expect(header.querySelector('.im-modal-description.v-card-subtitle')).toBeTruthy()
        expect(header.querySelector('.extra')).toBeTruthy()
        expect(header.querySelector('.im-close-button')).toBeTruthy()
        expect(overlay().querySelector('.im-modal-footer.v-card-actions .save')).toBeTruthy()
    })

    it('wraps a long title and description instead of cutting them off', async () => {
        mountModal({
            title: 'A long title of a dialog. '.repeat(5),
            description: 'A long description of what is about to happen. '.repeat(5),
        })
        await open()

        for (const part of overlay().querySelectorAll('.im-modal-title, .im-modal-description')) {
            expect(part.scrollWidth).toBe(part.clientWidth)
            expect(rect(part).height).toBeGreaterThan(40)
        }
    })

    it('keeps the close button at the first line of a long title', async () => {
        const positions = []

        for (const title of ['Title', 'A long title that needs a few lines. '.repeat(6)]) {
            mountModal({ title, description: 'Description' })
            await open()
            positions.push(middle(overlay().querySelector('.im-close-button')!) - rect(overlay().querySelector('.im-modal-title')!).top)
            await reset()
        }

        expect(positions[0]).toBeCloseTo(positions[1], 0)
    })

    it('keeps naming the dialog when the title gets its own id', async () => {
        mountModal({ content: () => h(ModalTitle, { id: 'mine' }, () => 'Custom title') })
        await open()

        expect(document.getElementById(overlay().getAttribute('aria-labelledby')!)!.textContent).toBe('Custom title')
    })

    it('names the dialog with a ModalTitle in the content', async () => {
        mountModal({ content: () => h(ModalTitle, () => 'Custom title') })
        await open()

        expect(document.getElementById(overlay().getAttribute('aria-labelledby')!)!.textContent).toBe('Custom title')
        expect(overlay().hasAttribute('aria-describedby')).toBe(false)
    })

    it('adds the part classes to the parts', async () => {
        mountModal({
            title: 'Title',
            footer: () => 'Footer',
            partClasses: {
                panel: 'x-panel',
                header: 'x-header',
                title: 'x-title',
                body: 'x-body',
                footer: 'x-footer',
                closeButton: 'x-close',
            },
        })
        await open()

        for (const [part, name] of Object.entries({ wrapper: 'panel', header: 'header', title: 'title', body: 'body', footer: 'footer' })) {
            expect(overlay().querySelector(`.im-modal-${part}`)!.classList).toContain(`x-${name}`)
        }

        expect(overlay().querySelector('.im-close-button')!.classList).toContain('x-close')
    })

    it('scrolls the whole card by default', async () => {
        mountModal({ title: 'Title', content: longContent, footer: () => 'Footer' })
        await open()

        const body = overlay().querySelector('.im-modal-body')!
        expect(card().scrollHeight).toBeGreaterThan(card().clientHeight)
        expect(body.scrollHeight).toBe(body.clientHeight)
        expect(rect(card()).bottom).toBeLessThanOrEqual(innerHeight)
    })

    it('keeps the header and footer in view with scroll inside', async () => {
        mountModal({ title: 'Title', content: longContent, footer: () => 'Footer', scroll: 'inside' })
        await open()

        const header = overlay().querySelector('.im-modal-header')!
        const body = overlay().querySelector('.im-modal-body')!
        const top = rect(header).top
        body.scrollTop = 500

        expect(body.scrollTop).toBeGreaterThan(0)
        expect(rect(header).top).toBe(top)
        expect(rect(overlay().querySelector('.im-modal-footer')!).bottom).toBeLessThanOrEqual(innerHeight)
    })

    it('divides a body that scrolls from the header and footer', async () => {
        const parts = { title: 'Title', content: 'Body', footer: () => 'Footer' }
        mountModals([
            { name: 'outside', ...parts },
            { name: 'inside', ...parts, scroll: 'inside' },
            { name: 'slideover', ...parts, slideover: true },
            { name: 'body', content: 'Body', slideover: true },
        ])

        for (const [name, dividers] of Object.entries({ outside: 0, inside: 2, slideover: 2, body: 0 })) {
            await open(`#${name}`)
            expect(overlay().querySelectorAll('.v-divider')).toHaveLength(dividers)
            // The label of an outlined field sticks out of its top, which a body that scrolls would cut off.
            expect(parseFloat(style(overlay().querySelector('.v-card-text')!).paddingTop)).toBe(dividers || name === 'body' ? 16 : 0)
            closeAll(true)
            await expectClosed()
        }
    })
})

describe('layout', () => {
    it.each([
        ['top', (box: DOMRect) => expect(box.top).toBeLessThan(100)],
        ['center', (box: DOMRect) => expect(Math.abs(box.top + box.height / 2 - innerHeight / 2)).toBeLessThan(2)],
        ['bottom', (box: DOMRect) => expect(box.bottom).toBeGreaterThan(innerHeight - 100)],
    ])('positions a modal at the %s', async (position, check) => {
        mountModal({ position })
        await open()

        check(rect(content()))
        expect(Math.abs(rect(content()).left + rect(content()).width / 2 - innerWidth / 2)).toBeLessThan(2)
    })

    it.each([
        [{}, 512],
        [{ maxWidth: '2xl' }, 672],
        [{ maxWidth: 'unknown' }, 512],
        [{ slideover: true }, 384],
        [{ slideover: true, maxWidth: 'md' }, 448],
    ])('sizes %o with the width of the token', async (config, width) => {
        mountModal(config)
        await open()

        expect(rect(content()).width).toBe(width)
    })

    it.each([
        ['right', { right: 1280, height: 800, width: 384 }],
        ['left', { left: 0, height: 800, width: 384 }],
        ['top', { top: 0, left: 0, width: 1280 }],
        ['bottom', { bottom: 800, left: 0, width: 1280 }],
    ])('attaches a %s slideover to its edge', async (position, box) => {
        mountModal({ slideover: true, position })
        await open()

        expect(rect(content())).toMatchObject(box)
        expect(style(card()).borderRadius).toBe('0px')
        expect(content().classList).toContain('im-slideover-dialog')
        expect([...content().classList].filter((name) => /^im-slideover-(left|right|top|bottom)$/.test(name))).toEqual(
            position === 'right' ? [] : [`im-slideover-${position}`],
        )
    })

    it.each([
        ['right', 'x', 120],
        ['left', 'x', -120],
        ['top', 'y', -120],
        ['bottom', 'y', 120],
    ] as const)('closes a %s slideover on a swipe toward its edge only', async (position, axis, distance) => {
        mountModal({ slideover: true, position })
        await open()

        swipe(-distance, card(), 500, axis)
        // Such as scrolling the content of a panel on the side.
        swipe(120, card(), 500, axis === 'x' ? 'y' : 'x')
        swipe(-120, card(), 500, axis === 'x' ? 'y' : 'x')
        await expectStaysOpen()

        swipe(distance, card(), 500, axis)
        await expectClosed()
    })

    it('stays open on a swipe that closeExplicitly refuses, and reports it', async () => {
        const onClosePrevented = vi.fn()
        mountModal({ slideover: true, closeExplicitly: true, onClosePrevented })
        await open()

        swipe(120, card(), 500, 'x')
        await expectStaysOpen()
        expect(onClosePrevented).toHaveBeenCalledWith({ reason: 'swipe', preventedBy: 'closeExplicitly' })
    })

    it('keeps left slideovers on the left in right-to-left apps', async () => {
        mountModal({ slideover: true, position: 'left' }, { vuetify: { locale: { rtl: { en: true } } } })
        await open()

        expect(rect(content()).left).toBe(0)
    })

    it('puts a slideover without an edge position on the right', async () => {
        mountModal({ position: 'center' })
        await open('#test', { config: { slideover: true } })

        expect(rect(content()).right).toBe(1280)
        await pressEscape()
        await expectClosed()
    })

    it('slides a slideover in from its edge', async () => {
        const animate = vi.spyOn(Element.prototype, 'animate')
        mountModal({ slideover: true, position: 'left' })
        await open()

        expect(animate.mock.calls.some(([keyframes]) => (keyframes as Keyframe[])[0]?.transform === 'translate(-100%, 0%)')).toBe(true)
    })

    it('grows a modal out of the element that opened it', async () => {
        const animate = vi.spyOn(Element.prototype, 'animate')
        mountModal()
        const opener = document.body.appendChild(document.createElement('button'))
        opener.focus()

        await open()

        const call = animate.mock.calls.findIndex(([keyframes]) => String((keyframes as Keyframe[])[0]?.transform).includes('scale('))
        expect(animate.mock.contexts[call]).toBe(content())
    })

    it('follows the fullscreen option and its breakpoint', async () => {
        mountModal({ fullscreen: true })
        await open()
        expect(isFullscreen()).toBe(true)
        expect(rect(content())).toMatchObject({ width: 1280, height: 800 })
        await pressEscape()
        await expectClosed()

        // Vuetify's md starts at 840px.
        await open('#test', { config: { fullscreen: false, fullscreenBelow: 'md' } })
        expect(isFullscreen()).toBe(false)
        await browser.viewport(800, 800)
        await vi.waitFor(() => expect(isFullscreen()).toBe(true))
    })

    it('stays a centered modal on phones by default', async () => {
        await browser.viewport(400, 800)
        mountModal()
        await open()

        expect(overlay().classList).not.toContain('v-dialog--fullscreen')
        expect(rect(content()).width).toBeLessThan(400)
    })
})

describe('sheet', () => {
    it('turns a modal into a bottom sheet below the breakpoint', async () => {
        await browser.viewport(400, 800)
        mountModal({ sheetBelow: 'sm', content: longContent })
        await open()

        expect(rect(content())).toMatchObject({ left: 0, width: 400, bottom: 800 })
        expect(rect(content()).height).toBeCloseTo(680, 0)
        expect(overlay().querySelector('.im-sheet-handle')).toBeTruthy()
        expect(style(card()).borderTopLeftRadius).not.toBe('0px')
        expect(style(card()).borderBottomLeftRadius).toBe('0px')
    })

    it('stays a modal at and above the breakpoint', async () => {
        mountModal({ sheetBelow: 'sm' })
        await open()

        expect(rect(content()).width).toBe(512)
        expect(overlay().querySelector('.im-sheet-handle')).toBeNull()
    })

    it('closes on a swipe down, but not on a short one', async () => {
        await browser.viewport(400, 800)
        mountModal({ sheetBelow: 'sm' })
        const modal = await open()

        await swipe(40)
        await expectStaysOpen()

        await swipe(120)
        expect((await modal.closed).reason).toBe('swipe')
        await expectClosed()
    })

    it('closes a sheet that does not block the page on a swipe, and leaves the focus on the page', async () => {
        await browser.viewport(400, 800)
        mountModal({ sheetBelow: 'sm', blocking: false })
        const outside = document.body.appendChild(document.createElement('button'))
        outside.style.cssText = 'position: fixed; top: 0'
        await open()
        await userEvent.click(outside)

        await swipe(120)
        await expectClosed()
        expect(document.activeElement).toBe(outside)
    })

    it.each([
        ['a drag on a slider', () => h(VSlider, { class: 'target', direction: 'vertical' }), '.v-slider__container', 120],
        ['a drag on a color picker', () => h(VColorPicker), '.v-color-picker-canvas canvas', 120],
        ['a tap in a carousel', () => h(VCarousel, () => h(VCarouselItem, () => h('p', { class: 'slide' }, 'Slide'))), '.slide', 0],
        ['a drag in a text field', () => h('textarea'), 'textarea', 120],
        ['a drag in a rich text editor', () => h('div', { contenteditable: 'true' }, [h('p', 'Text')]), '[contenteditable] p', 120],
        ['a drag on an element that opts out', () => h('div', { 'data-inertiaui-no-swipe': '' }, [h('p', 'Map')]), 'p', 120],
    ])('stays open on %s', async (_name, control, selector, distance) => {
        await browser.viewport(400, 800)
        mountModal({ sheetBelow: 'sm', content: control })
        await open()

        // An ordinary touch before it, further up: a carousel hides the start of its own touches.
        swipe(0, card(), 100)
        swipe(distance, overlay().querySelector(selector)!)
        await expectStaysOpen()

        swipe(120)
        await expectClosed()
    })

    it('stays open on a drag that adjusts a text selection', async () => {
        await browser.viewport(400, 800)
        mountModal({ sheetBelow: 'sm' })
        await open()

        window.getSelection()!.selectAllChildren(overlay().querySelector('.im-modal-body')!)
        swipe(120)
        await expectStaysOpen()

        window.getSelection()!.removeAllRanges()
        swipe(120)
        await expectClosed()
    })

    it('ignores swipes when swipe to close is off', async () => {
        await browser.viewport(400, 800)
        mountModal({ sheetBelow: 'sm', swipeToClose: false })
        await open()

        await swipe(120)
        await expectStaysOpen()
        expect(overlay().querySelector('.im-sheet-handle')).toBeNull()
    })
})

describe('stacked modals', () => {
    it('only gives the top modal a scrim and hides covered modals from assistive technology', async () => {
        const [a, b] = await openTwo()

        expect(overlay(a.id).querySelector('.v-overlay__scrim')).toBeNull()
        expect(overlay(b.id).querySelector('.v-overlay__scrim')).toBeTruthy()
        expect(overlay(a.id).getAttribute('aria-hidden')).toBe('true')
        expect(overlay(b.id).hasAttribute('aria-hidden')).toBe(false)

        await pressEscape()
        await vi.waitFor(() => expect(overlay(a.id).querySelector('.v-overlay__scrim')).toBeTruthy())
        expect(overlay(a.id).hasAttribute('aria-hidden')).toBe(false)
    })

    it('cascades a covered modal up and behind by default, and brings it back', async () => {
        const [a] = await openTwo()

        expect(style(content(a.id)).scale).toBe('0.95')
        // Up by a rem, plus what scaling toward the center took off the top.
        expect(style(content(a.id)).translate).toBe('0% calc(-2.5% - 16px)')
        expect(style(content(a.id)).filter).toBe('brightness(0.92)')
        expect(card(a.id).getAttribute('data-stack')).toBe('cascade')
        expect(card(a.id).getAttribute('data-stack-depth')).toBe('1')

        await pressEscape()
        await vi.waitFor(() => expect(stack.value).toHaveLength(1))
        await settled()
        expect(style(content(a.id)).scale).toBe('none')
        expect(card(a.id).hasAttribute('data-stack-depth')).toBe(false)
    })

    it.each([
        ['left slideover', { slideover: true, position: 'left' }, 'calc(2.5% + 16px) 0%'],
        ['right slideover', { slideover: true }, 'calc(-2.5% - 16px) 0%'],
        ['bottom slideover', { slideover: true, position: 'bottom' }, '0% calc(-2.5% - 16px)'],
        ['top slideover', { slideover: true, position: 'top' }, '0% calc(2.5% + 16px)'],
        ['modal at the top', { position: 'top' }, '0% calc(2.5% + 16px)'],
    ])('cascades a covered %s away from its edge', async (_name, props, translate) => {
        mountModals([{ name: 'a', ...props }, { name: 'b' }])
        const a = await open('#a')
        await open('#b')
        await settled()

        expect(style(content(a.id)).translate).toBe(translate)
    })

    it('hides a modal three levels deep', async () => {
        mountModals(['a', 'b', 'c', 'd'].map((name) => ({ name })))
        const [a, b] = [await open('#a'), await open('#b')]
        await open('#c')
        await open('#d')
        await settled()

        expect(style(content(a.id)).opacity).toBe('0')
        expect(style(content(b.id)).opacity).toBe('1')
    })

    it.each([
        ['dim', { filter: 'brightness(0.5)', scale: 'none', opacity: '1' }],
        ['blur', { filter: 'blur(4px)', scale: 'none', opacity: '1' }],
        ['hide', { filter: 'none', scale: 'none', opacity: '0' }],
        ['none', { filter: 'none', scale: 'none', opacity: '1' }],
    ])('styles a covered modal with the %s stack style', async (stackStyle, expected) => {
        const [a] = await openTwo(stackStyle)

        expect(style(content(a.id))).toMatchObject(expected)
    })
})

describe('options', () => {
    it('keeps a kept modal mounted while it is closed', async () => {
        const Field = defineComponent({ render: () => h('input', { class: 'field' }) })
        mountModal({ keepMounted: true, content: Field })
        const modal = await open()
        overlay(modal.id).querySelector<HTMLInputElement>('.field')!.value = 'typed'

        await pressEscape()
        await vi.waitFor(() => expect(stack.value).toHaveLength(0))
        await vi.waitFor(() => expect(overlay(modal.id).getAttribute('aria-hidden')).toBe('true'))
        expect(overlay(modal.id).classList).not.toContain('v-overlay--active')

        const again = await open()
        expect(again.id).toBe(modal.id)
        expect(overlay(modal.id).querySelector<HTMLInputElement>('.field')!.value).toBe('typed')
    })

    it('leaves the page usable beneath a modal that does not block it', async () => {
        mountModal({ blocking: false, content: () => h('button', { class: 'inside' }, 'Inside') })
        document.body.style.minHeight = '3000px'
        const outside = document.body.appendChild(document.createElement('button'))
        await open()

        expect(overlay().getAttribute('aria-modal')).toBe('false')
        expect(overlay().querySelector('.v-overlay__scrim')).toBeNull()
        expect(document.documentElement.classList).not.toContain('v-overlay-scroll-blocked')

        await userEvent.click(outside)
        await pressEscape()
        await expectStaysOpen()
        expect(document.activeElement).toBe(outside)

        await userEvent.click(overlay().querySelector('.inside')!)
        await pressEscape()
        await expectClosed()
    })

    it('takes the focus when it does not block the page, so Escape closes it from the keyboard', async () => {
        mountModal({ blocking: false })
        const opener = document.body.appendChild(document.createElement('button'))
        opener.focus()
        await open()
        expect(overlay().contains(document.activeElement)).toBe(true)

        await pressEscape()
        await expectClosed()
        expect(document.activeElement).toBe(opener)
    })

    it.each([
        ['', {}],
        [', with an initial focus', { initialFocus: '.first' }],
    ])('leaves the focus on the page when the user moved it there before a modal that does not block it was in%s', async (_name, props) => {
        mountModal({ blocking: false, content: () => h('button', { class: 'first' }), ...props })
        document.body.appendChild(document.createElement('button')).focus()
        const field = document.body.appendChild(document.createElement('input'))
        await visitModal('#test')
        await vi.waitFor(() => expect(overlay()).toBeTruthy())
        field.focus()

        await vi.waitFor(() => expect(overlay().querySelector('[data-inertiaui-modal-entered="true"]')).toBeTruthy())
        expect(document.activeElement).toBe(field)
    })

    it('blocks the scroll of the page beneath a modal', async () => {
        mountModal()
        document.body.style.minHeight = '3000px'
        await open()

        expect(document.documentElement.classList).toContain('v-overlay-scroll-blocked')
    })

    it('renders in the portal element', async () => {
        const portal = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'portal' }))
        mountModal({ portal: '#portal' })
        await open()

        expect(portal.contains(overlay())).toBe(true)
    })

    it('takes the role of the config', async () => {
        mountModal({ role: 'alertdialog' })
        await open()

        expect(overlay().getAttribute('role')).toBe('alertdialog')
    })

    it('moves the focus into the dialog and returns it to the opener', async () => {
        mountModal()
        const opener = document.body.appendChild(document.createElement('button'))
        opener.focus()

        await open()
        expect(overlay().contains(document.activeElement)).toBe(true)

        await pressEscape()
        await expectClosed()
        expect(document.activeElement).toBe(opener)
    })

    it('focuses the element with autofocus, unless a component focused another one', async () => {
        const focusing = ref(false)
        mountModal({
            content: () => [
                // Like the autofocus of a v-text-field, which waits until the field is visible.
                h('input', { class: 'first', onVnodeMounted: ({ el }) => focusing.value && setTimeout(() => el!.focus(), 100) }),
                h('input', { class: 'second', autofocus: true }),
            ],
        })
        // Browsers apply autofocus themselves while nothing on the page has the focus.
        document.body.appendChild(document.createElement('button')).focus()

        await open()
        expect(document.activeElement).toBe(overlay().querySelector('.second'))
        closeAll()
        await expectClosed()

        focusing.value = true
        await open()
        expect(document.activeElement).toBe(overlay().querySelector('.first'))
    })

    it('focuses the initial and final focus elements', async () => {
        mountModal({
            initialFocus: '.second',
            finalFocus: '#final',
            content: () => [h('button', { class: 'first' }), h('button', { class: 'second' })],
        })
        const final = document.body.appendChild(Object.assign(document.createElement('button'), { id: 'final' }))
        document.body.appendChild(document.createElement('button')).focus()

        await open()
        expect(document.activeElement).toBe(overlay().querySelector('.second'))

        await pressEscape()
        await expectClosed()
        expect(document.activeElement).toBe(final)
    })

    it('returns the focus to the page when every modal closes at once', async () => {
        mountModals([{ name: 'a', content: () => h('button', { class: 'inside' }) }, { name: 'b' }])
        const opener = document.body.appendChild(document.createElement('button'))
        opener.focus()
        const a = await open('#a')
        overlay(a.id).querySelector<HTMLElement>('.inside')!.focus()
        await open('#b')

        a.close()
        await expectClosed()
        expect(document.activeElement).toBe(opener)
    })
})

describe('customization', () => {
    it('passes dialog and card props through', async () => {
        mountModal({ dialogProps: { scrim: 'red', 'content-class': 'mine' }, cardProps: { color: 'primary' } })
        await open()

        expect([...content().classList]).toEqual(expect.arrayContaining(['im-modal-dialog', 'mine']))

        expect(overlay().querySelector('.v-overlay__scrim')!.classList).toContain('bg-red')
        expect(card().classList).toContain('bg-primary')
    })

    it('scopes Vuetify defaults under InertiaModal to modals', async () => {
        mountModals([{ name: 'test' }], {
            vuetify: { defaults: { InertiaModal: { VDialog: { scrim: 'red', VCard: { color: 'secondary' } } } } },
            extra: () => h(VCard, { class: 'outside' }),
        })
        await open()

        expect(overlay().querySelector('.v-overlay__scrim')!.classList).toContain('bg-red')
        expect(card().classList).toContain('bg-secondary')
        expect(document.querySelector('.outside')!.classList).not.toContain('bg-secondary')
    })
})
