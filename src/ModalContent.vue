<script lang="ts">
import type { ModalInstance } from '@inertiaui/modal-vue/headless'

// The element that had focus when each modal opened. An instant modal renders twice, because its
// page replaces its loading panel: the second dialog finds the modal here and takes over.
const openers = new WeakMap<ModalInstance, HTMLElement | null>()
</script>

<script setup lang="ts">
import { useModalStack, type ClosePreventedEvent, type ModalBreakpoint, type ModalContext } from '@inertiaui/modal-vue/headless'
import { computed, provide, reactive, ref, useTemplateRef, watch, watchEffect, type CSSProperties } from 'vue'
import { useDefaults, useDisplay, useRtl, type Anchor } from 'vuetify'
import { VCard, VCardText } from 'vuetify/components/VCard'
import { VDialog } from 'vuetify/components/VDialog'
import { VDivider } from 'vuetify/components/VDivider'
import { Touch as vTouch } from 'vuetify/directives/touch'
import CloseButton from './CloseButton.vue'
import { getMaxWidth } from './maxWidth'
import { labelsKey, ModalDescription, ModalFooter, ModalHeader, ModalTitle } from './ModalParts'
import { panelTransition, reducedMotion } from './transitions'

type Edge = 'left' | 'right' | 'top' | 'bottom'

const props = defineProps<{
    context: ModalContext
    title?: string
    description?: string
    dialogProps?: Record<string, unknown>
    cardProps?: Record<string, unknown>
}>()

const slots = defineSlots<{ default?(): unknown; header?(): unknown; footer?(): unknown }>()

// Scopes `createVuetify({ defaults: { InertiaModal: { VDialog: { ... } } } })` to these modals.
useDefaults({}, 'InertiaModal')

// The parent keys this component by modal, so the context never changes.
const { context } = props
const modal = context.instance
const config = context.config

const { stack } = useModalStack()
const { isRtl } = useRtl()
const display = useDisplay()
const dialog = useTemplateRef<InstanceType<typeof VDialog>>('dialog')
const entered = ref(false)

const labels = reactive({ title: false, description: false })
provide(labelsKey, labels)

const takesOver = openers.has(modal)

// Read before the dialog takes focus: the transition grows from the element and focus returns to it.
function rememberOpener() {
    openers.set(modal, document.activeElement === document.body ? null : (document.activeElement as HTMLElement | null))
}

if (!takesOver) {
    rememberOpener()
}

const type = computed(() => (config.value.slideover ? 'slideover' : 'modal'))

// Breakpoints are Vuetify's display thresholds, so they follow the app's `createVuetify({ display })`.
const below = (breakpoint: ModalBreakpoint | false) =>
    !!breakpoint && display.width.value < display.thresholds.value[breakpoint === '2xl' ? 'xxl' : breakpoint]

const fullscreen = computed(() => config.value.fullscreen || below(config.value.fullscreenBelow))
const sheet = computed(() => !fullscreen.value && below(config.value.sheetBelow))

/** The screen edge a slideover or sheet is attached to: it slides in from there and a swipe toward it closes it. */
/** The direction that leads off-screen at each edge. */
const outward: Record<Edge, [x: number, y: number]> = { left: [-1, 0], right: [1, 0], top: [0, -1], bottom: [0, 1] }

// A slideover with a position that is no edge, such as a modal's `center`, sits on the right like the original package's.
const edge = computed<Edge | null>(() =>
    sheet.value ? 'bottom' : config.value.slideover ? (config.value.position in outward ? (config.value.position as Edge) : 'right') : null,
)

// Vuetify's dialog transition cannot skip its entrance, and changing the kind of a transition
// remounts the content, so the kind is fixed when the dialog mounts.
const transition =
    edge.value || takesOver
        ? panelTransition(() => {
              const [x, y] = edge.value ? outward[edge.value] : [0, 0]

              return edge.value ? { transform: `translate(${x * 100}%, ${y * 100}%)` } : { opacity: 0, transform: 'scale(0.95)' }
          }, takesOver)
        : fullscreen.value
          ? 'dialog-bottom-transition'
          : undefined

// Only the body scrolls, between the header and footer.
const scrollable = computed(() => config.value.scroll === 'inside' || sheet.value)

const layout = computed(() => {
    const { maxWidth, position } = config.value

    if (fullscreen.value) {
        return { fullscreen: true }
    }

    if (!edge.value) {
        return { location: position as Anchor, maxWidth: getMaxWidth(maxWidth), target: openers.get(modal) ?? undefined }
    }

    if (edge.value === 'top' || edge.value === 'bottom') {
        // Spans the width of the screen and takes its height from its content.
        return {
            location: edge.value as Anchor,
            width: '100%',
            maxWidth: '100%',
            maxHeight: sheet.value ? '85dvh' : '100%',
        }
    }

    return {
        // Slideover sides are physical like the original package, while Vuetify locations follow the text direction.
        location: ((edge.value === 'left') !== isRtl.value ? 'left' : 'right') as Anchor,
        width: '100%',
        maxWidth: getMaxWidth(maxWidth, 'sm'),
        height: '100%',
        maxHeight: '100%',
    }
})

/** How many open modals cover this one. */
const depth = computed(() => stack.value.slice(context.index.value + 1).filter((other) => other.isOpen).length)

// The stack styles of the original package's theme, without measuring the panels in front.
const stackStyle = computed<CSSProperties>(() => {
    const levels = depth.value
    const style = config.value.stack

    if (!levels || style === 'none') {
        return {}
    }

    if (style === 'hide') {
        return { opacity: 0 }
    }

    if (style === 'blur') {
        return { filter: 'blur(4px)' }
    }

    if (style === 'dim') {
        return { filter: 'brightness(0.5)' }
    }

    // Cascade: toward the edge that stays free, which is up for modals and away from the screen edge otherwise.
    const [x, y] = edge.value ? outward[edge.value].map((axis) => -axis) : [0, config.value.position === 'top' ? 1 : -1]
    const scale = 1 - 0.05 * levels
    // Scaling shrinks toward the center, so half of what it takes off moves the free edge back in place.
    const shift = `calc(${(1 - scale) * 50}% + ${levels}rem)`

    return {
        scale,
        translate: `calc(${x} * ${shift}) calc(${y} * ${shift})`,
        filter: `brightness(${1 - 0.08 * levels})`,
        opacity: levels >= 3 ? 0 : undefined,
    }
})

// The engine can open a modal beneath open ones, such as the base page of a direct visit that is
// itself a modal. Vuetify puts the dialog it activates last on top, so this one waits its turn.
const covered = () => stack.value.slice(context.index.value + 1).some((other) => other.isOpen && openers.has(other))
const ready = ref(!covered())

watchEffect(() => {
    if (context.isOpen.value && !covered()) {
        ready.value = true
    }
})

const open = computed(() => context.isOpen.value && ready.value)
let shown = open.value

const attach = computed(() => {
    const { portal } = config.value

    // Vuetify teleports to the body by default, also when the selector matches nothing.
    return typeof portal === 'string'
        ? portal === 'body'
            ? undefined
            : (document.querySelector<HTMLElement>(portal) ?? undefined)
        : (portal ?? undefined)
})

const bindings = computed(() => {
    const { blocking } = config.value

    return {
        ...layout.value,
        transition,
        scrollable: scrollable.value || undefined,
        attach: attach.value,
        // A kept local modal stays mounted while it is closed.
        eager: modal.keepMounted || undefined,
        // The page stays usable beneath a modal that does not block it.
        ...(blocking ? {} : { scrollStrategy: 'none' as const, retainFocus: false, captureFocus: false }),
        ...props.dialogProps,
        contentClass: [
            `im-${type.value}-dialog`,
            { [`im-slideover-${edge.value}`]: config.value.slideover && edge.value !== 'right' },
            props.dialogProps?.contentClass ?? props.dialogProps?.['content-class'],
        ],
        modelValue: open.value,
        // Only the top modal dims the page; leaving it unset keeps Vuetify defaults and dialogProps in charge.
        scrim: context.onTopOfStack.value && blocking ? (props.dialogProps?.scrim as string | boolean | undefined) : false,
        // Closing goes through the engine, which Vuetify asks by updating the model.
        persistent: false,
        // Browser back belongs to Inertia and the engine.
        closeOnBack: false,
        contentProps: {
            style: {
                margin: edge.value && !fullscreen.value ? 0 : undefined,
                // Only between the enter and leave transitions, which animate other properties of the same element.
                transition:
                    entered.value && context.isOpen.value && !reducedMotion()
                        ? ['translate', 'scale', 'filter', 'opacity']
                              .map((property) => `${property} 0.4s cubic-bezier(0.32, 0.72, 0, 1)`)
                              .join()
                        : undefined,
                ...stackStyle.value,
            },
        },
    }
})

// Vuetify reports an outside click before it asks to close, and Escape only asks to close.
let outside = false

function onUpdateModelValue(value: boolean) {
    const reason = outside ? 'outside' : 'escape'
    outside = false

    // Stacked modals render beside this one, so Vuetify reports clicks in them as outside clicks.
    if (!value && context.onTopOfStack.value) {
        dismiss(reason)
    }
}

const ownsFocus = () => !!dialog.value?.contentEl?.contains(document.activeElement)
let dismissing = false

/** Closes for a reason the options may refuse, like the original package: a refusal bounces the panel. */
async function dismiss(reason: ClosePreventedEvent['reason']) {
    const { blocking, closeExplicitly, closeOnClickOutside, closeOnEscape } = config.value

    // A modal that does not block the page ignores outside clicks, and Escape unless the focus is in it.
    if (dismissing || (!blocking && (reason === 'outside' || (reason === 'escape' && !ownsFocus())))) {
        return
    }

    const preventedBy = closeExplicitly
        ? 'closeExplicitly'
        : reason === 'escape'
          ? !closeOnEscape && 'closeOnEscape'
          : reason === 'outside' && !closeOnClickOutside && 'closeOnClickOutside'

    // A before-close callback may take a while, and a second attempt must not run it again.
    dismissing = true

    try {
        if (preventedBy || (!(await context.close(reason)) && context.isOpen.value)) {
            context.emit('close-prevented', { reason, preventedBy: preventedBy || 'beforeClose' } satisfies ClosePreventedEvent)
            dialog.value?.animateClick()
        }
    } finally {
        dismissing = false
    }
}

// A touch on these moves the control or selects text: what the original package ignores, and Vuetify's own drag controls.
const noSwipe =
    'input, textarea, select, video, audio, [role="slider"], [draggable="true"], [data-inertiaui-no-swipe], ' +
    '.v-slider, .v-color-picker-canvas, .v-time-picker-clock'

// Whether the current touch may swipe the panel. A component that swipes itself, such as a carousel, stops
// the start of the touch but not its end, so every touch counts as one of those until its start arrives.
let swiping = false

function onTouchStart({ originalEvent }: { originalEvent: TouchEvent }) {
    const target = originalEvent.target as HTMLElement
    const selection = window.getSelection()
    const selecting = !!selection && !selection.isCollapsed && !!dialog.value?.contentEl?.contains(selection.anchorNode)

    swiping = !selecting && !target.isContentEditable && !target.closest(noSwipe)
}

// Vuetify's touch directive keeps the handlers it gets when it mounts, so each one checks the current state.
const swipe = {
    start: onTouchStart,
    ...Object.fromEntries(
        Object.entries({ left: 'left', right: 'right', up: 'top', down: 'bottom' }).map(([direction, toward]) => [
            direction,
            ({ offsetX, offsetY }: { offsetX: number; offsetY: number }) => {
                // Vuetify reports a swipe after 16px, which is too eager to close a panel.
                if (
                    swiping &&
                    config.value.swipeToClose &&
                    edge.value === toward &&
                    entered.value &&
                    context.onTopOfStack.value &&
                    Math.hypot(offsetX, offsetY) >= 64
                ) {
                    dismiss('swipe')
                }
            },
        ]),
    ),
}

function focusTarget(target: string | HTMLElement | null, root: ParentNode | null | undefined) {
    return typeof target === 'string' ? root?.querySelector<HTMLElement>(target) : target
}

function onAfterEnter() {
    entered.value = true
    const content = dialog.value?.contentEl
    const { blocking, initialFocus } = config.value
    const onOpener = [document.body, openers.get(modal)].includes(document.activeElement as HTMLElement)

    // The user may move the focus while a modal that does not block the page enters.
    if (blocking || onOpener || ownsFocus()) {
        // Browsers ignore autofocus on content that comes in later. A component may have focused a control already.
        const focused = ownsFocus() && document.activeElement !== content
        const target = focusTarget(initialFocus, content) ?? (focused ? null : content?.querySelector<HTMLElement>('[autofocus]'))

        target?.focus()

        // Vuetify only focuses a dialog that blocks the page.
        if (!blocking && !ownsFocus()) {
            content?.focus({ preventScroll: true })
        }
    }

    context.afterEnter()
}

function onAfterLeave() {
    entered.value = false
    context.afterLeave()
}

watch(
    open,
    (value) => {
        shown ||= value

        if (value && !entered.value && modal.keepMounted) {
            // A kept modal that opens again.
            rememberOpener()
        }
    },
    { flush: 'sync' },
)

watch(
    context.isOpen,
    (isOpen) => {
        if (isOpen) {
            return
        }

        const above = stack.value.slice(context.index.value + 1).filter((other) => other.isOpen)

        if (!shown) {
            // The dialog never opened, so there is no leave transition that tells the engine.
            context.afterLeave()
        }

        const returnTo = focusTarget(config.value.finalFocus, document) ?? openers.get(modal)

        // A reload error can close this modal alone. The focus stays in the open ones above, and those opened
        // from this modal return it to where this one would, as their opener leaves the page.
        if (above.length) {
            above
                .filter((other) => dialog.value?.contentEl?.contains(openers.get(other) ?? null))
                .forEach((other) => openers.set(other, returnTo ?? null))
            openers.delete(modal)

            return
        }

        // When the modals beneath close along, the lowest one returns the focus. A modal that does not
        // block the page leaves the focus where the user moved it.
        const elsewhere = !config.value.blocking && document.activeElement !== document.body && !ownsFocus()

        if (!elsewhere && stack.value.slice(0, context.index.value).every((other) => other.isOpen || !openers.has(other))) {
            returnTo?.focus({ preventScroll: true })
        }
    },
    { flush: 'post' },
)

if (takesOver) {
    // The scrim of the loading panel left without a transition, so this one must not fade in.
    const stop = watch(
        () => dialog.value?.scrimEl,
        (scrim) => {
            // Vuetify hands out a comment where it renders no scrim.
            if (!(scrim instanceof HTMLElement)) {
                return
            }

            stop()
            scrim.style.transition = 'none'
            scrim.style.opacity = 'var(--v-overlay-opacity)'

            const release = () =>
                scrim.classList.contains('fade-transition-enter-active')
                    ? requestAnimationFrame(release)
                    : (scrim.style.transition = scrim.style.opacity = '')

            requestAnimationFrame(release)
        },
        { flush: 'post' },
    )
}
</script>

<template>
    <VDialog
        ref="dialog"
        v-bind="bindings"
        :role="config.role"
        :aria-modal="config.blocking ? 'true' : 'false'"
        :aria-labelledby="labels.title ? context.titleId : undefined"
        :aria-describedby="labels.description ? context.descriptionId : undefined"
        :aria-hidden="!open || !context.onTopOfStack.value || undefined"
        :data-inertiaui-modal-id="context.id"
        :data-inertiaui-modal-index="context.index.value"
        @click:outside="outside = true"
        @update:model-value="onUpdateModelValue"
        @after-enter="onAfterEnter"
        @after-leave="onAfterLeave"
    >
        <VCard
            v-touch="swipe"
            @touchstart.capture.passive="swiping = false"
            :class="[`im-${type}-wrapper`, `im-${type}-content`, config.partClasses.panel]"
            :rounded="sheet ? '0 t-xl' : edge ? 0 : undefined"
            :data-stack="config.stack"
            :data-stack-depth="depth || undefined"
            :data-inertiaui-modal-entered="entered"
            v-bind="cardProps"
        >
            <div
                v-if="sheet && config.swipeToClose"
                :class="['im-sheet-handle mx-auto mt-2 rounded-pill flex-shrink-0', config.partClasses.sheetHandle]"
                style="width: 40px; height: 4px; background: currentColor; opacity: 0.3"
                aria-hidden="true"
            />

            <ModalHeader v-if="title || description || slots.header" class="align-start">
                <ModalTitle v-if="title">{{ title }}</ModalTitle>
                <ModalDescription v-if="description">{{ description }}</ModalDescription>
                <slot name="header" />

                <!-- On the first line of the title, with its icon at the edge of the content. -->
                <template v-if="config.closeButton" #append>
                    <div class="my-n1 me-n2">
                        <CloseButton />
                    </div>
                </template>
            </ModalHeader>

            <div v-else-if="config.closeButton" class="position-absolute top-0 pa-2" style="inset-inline-end: 0; z-index: 1">
                <CloseButton />
            </div>

            <!-- Marks where the content scrolls away, like Vuetify's own scrollable dialogs. -->
            <VDivider v-if="scrollable && slots.default && (title || description || slots.header)" />

            <VCardText v-if="slots.default" :class="[`im-${type}-body`, config.partClasses.body]">
                <slot />
            </VCardText>

            <VDivider v-if="scrollable && slots.default && slots.footer" />

            <ModalFooter v-if="slots.footer">
                <slot name="footer" />
            </ModalFooter>
        </VCard>
    </VDialog>
</template>
