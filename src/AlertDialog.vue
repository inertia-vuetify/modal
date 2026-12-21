<script setup lang="ts">
import type { DialogVariant } from '@inertiaui/modal-vue/headless'
import { VBtn } from 'vuetify/components/VBtn'
import Modal from './Modal.vue'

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
        :title
        :description
    >
        <template #footer="{ close, resolve }">
            <VBtn v-if="cancelText !== undefined" class="im-alert-dialog-cancel" @click="close()">{{ cancelText }}</VBtn>
            <VBtn
                class="im-alert-dialog-action"
                :color="variant === 'destructive' ? 'error' : 'primary'"
                variant="flat"
                @click="resolve(true)"
            >
                {{ actionText }}
            </VBtn>
        </template>
    </Modal>
</template>
