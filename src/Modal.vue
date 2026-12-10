<script setup lang="ts">
import { HeadlessModal, type HeadlessModalSlotProps, type ModalRef } from '@inertiaui/modal-vue/headless'
import { useTemplateRef } from 'vue'
import ModalContent from './ModalContent.vue'

// The modal options, `name`, `keepMounted`, and listeners go to HeadlessModal as attributes, so
// the original package stays the owner of the option list.
defineOptions({ inheritAttrs: false })

defineProps<{
    title?: string
    description?: string
    dialogProps?: Record<string, unknown>
    cardProps?: Record<string, unknown>
}>()

defineSlots<{
    default?(props: HeadlessModalSlotProps): unknown
    header?(props: HeadlessModalSlotProps): unknown
    footer?(props: HeadlessModalSlotProps): unknown
}>()

const headless = useTemplateRef<ModalRef>('headless')

// Exposes what HeadlessModal exposes, read when accessed.
defineExpose(
    new Proxy({} as ModalRef, {
        get: (_, key) => Reflect.get(headless.value ?? {}, key),
        has: (_, key) => Reflect.has(headless.value ?? {}, key),
    }),
)
</script>

<template>
    <HeadlessModal ref="headless" v-bind="$attrs" v-slot="slotProps">
        <ModalContent :key="slotProps.id" :context="slotProps.modalContext" :title :description :dialog-props :card-props>
            <template v-if="$slots.default" #default>
                <slot v-bind="slotProps" />
            </template>

            <template v-if="$slots.header" #header>
                <slot name="header" v-bind="slotProps" />
            </template>

            <template v-if="$slots.footer" #footer>
                <slot name="footer" v-bind="slotProps" />
            </template>
        </ModalContent>
    </HeadlessModal>
</template>
