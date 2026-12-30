<script setup lang="ts">
import type { DialogVariant } from '@inertiaui/modal-vue/headless'
import { VBtn } from 'vuetify/components/VBtn'
import Modal from './Modal.vue'
import { ModalDescription, ModalTitle } from './ModalParts'

// Without a cancel text the dialog is an alert, with the action button alone.
defineProps<{ title: string; description?: string; actionText: string; cancelText?: string; variant?: DialogVariant }>()
</script>

<template>
    <!-- Cancel is the safe choice of a confirm, so it takes the focus. -->
    <Modal
        role="alertdialog"
        max-width="lg"
        :slideover="false"
        :fullscreen="false"
        :fullscreen-below="false"
        :sheet-below="false"
        :close-button="false"
        :close-explicitly="false"
        close-on-escape
        close-on-click-outside
        :reload-on-close="false"
        :initial-focus="cancelText === undefined ? '.im-alert-dialog-action' : '.im-alert-dialog-cancel'"
    >
        <template #header>
            <div class="pt-2">
                <ModalTitle>{{ title }}</ModalTitle>
                <ModalDescription v-if="description" class="mt-2 opacity-100">{{ description }}</ModalDescription>
            </div>
        </template>

        <template #footer="{ close, resolve, config }">
            <!-- Long button texts stack instead of leaving the card, laid out like the footer around them.
                 With the footer's own padding, the buttons keep the distance of the texts to the card's edge,
                 unless the app lays the footer out itself. -->
            <div
                :class="['d-flex flex-wrap flex-grow-1', { 'px-4 pb-4': !config.partClasses.footer }]"
                style="justify-content: inherit; gap: inherit"
            >
                <VBtn v-if="cancelText !== undefined" :slim="false" class="im-alert-dialog-cancel" @click="close()">{{ cancelText }}</VBtn>
                <VBtn
                    :slim="false"
                    class="im-alert-dialog-action"
                    :color="variant === 'destructive' ? 'error' : 'primary'"
                    variant="flat"
                    @click="resolve(true)"
                >
                    {{ actionText }}
                </VBtn>
            </div>
        </template>
    </Modal>
</template>
