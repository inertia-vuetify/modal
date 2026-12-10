<script setup lang="ts">
import { ModalLink } from '@inertiaui/modal-vue'
import { cloneVNode, type FunctionalComponent } from 'vue'
import { VBtn } from 'vuetify/components/VBtn'

defineOptions({ inheritAttrs: false })

defineProps<{ href: string }>()

defineSlots<{ default?(props: { loading: boolean }): unknown }>()

// ModalLink hands its loading state to its slot and the link's attributes and listeners to `as`,
// so `as` puts those on the button the slot renders.
const Link: FunctionalComponent = (props, { slots }) => cloneVNode(slots.default!()[0], props)
</script>

<template>
    <ModalLink v-slot="{ loading }" v-bind="$attrs" :as="Link" :href>
        <VBtn :loading>
            <!-- An empty slot would hide the button's `text` and `icon` props. -->
            <template v-if="$slots.default" #default>
                <slot :loading />
            </template>
        </VBtn>
    </ModalLink>
</template>
