<script setup lang="ts">
import { ModalLink } from '@inertiaui/modal-vue/headless'
import { cloneVNode, type FunctionalComponent } from 'vue'
import { VBtn } from 'vuetify/components/VBtn'

defineOptions({ inheritAttrs: false })

defineProps<{ href: string }>()

// The slots of the button, each with the loading state.
const names = ['default', 'prepend', 'append', 'loader'] as const

defineSlots<{ [Name in (typeof names)[number]]?: (props: { loading: boolean }) => unknown }>()

// ModalLink hands its loading state to its slot and the link's attributes and listeners to `as`,
// so `as` puts those on the button the slot renders. A link has no disabled state, and Vuetify only
// stops the pointer. It stays the same element, as an open modal returns the focus to it.
const Link: FunctionalComponent<{ disabled?: boolean | '' }> = (props, { slots }) =>
    cloneVNode(
        slots.default!()[0],
        props.disabled || props.disabled === ''
            ? { ...props, tabindex: -1, 'aria-disabled': true, onClick: (event: MouseEvent) => event.preventDefault() }
            : props,
    )

// Vue would add the listeners once more, with the click that a disabled button drops.
Link.inheritAttrs = false
</script>

<template>
    <ModalLink v-slot="{ loading }" v-bind="$attrs" :as="Link" :href>
        <VBtn :loading>
            <!-- Only the slots that were passed: an empty default slot would hide the button's `text` and `icon` props. -->
            <template v-for="name in names.filter((slot) => $slots[slot])" #[name]>
                <slot :name :loading />
            </template>
        </VBtn>
    </ModalLink>
</template>
