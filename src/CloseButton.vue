<script setup lang="ts">
import { getConfig, useModal } from '@inertiaui/modal-vue/headless'
import { useLocale } from 'vuetify'
import { VBtn } from 'vuetify/components/VBtn'

const modal = useModal()!
const { t } = useLocale()

// The original package's default label is English; Vuetify's locale translates it unless the app set its own.
const label = () => {
    const closeLabel = getConfig('closeLabel') as string

    return closeLabel === 'Close' ? t('$vuetify.close') : closeLabel
}

// A before-close callback may take a while, and a second click must not run it again.
let closing = false

async function close() {
    if (closing) {
        return
    }

    closing = true

    try {
        await modal.close('close-button')
    } finally {
        closing = false
    }
}
</script>

<template>
    <VBtn
        :class="['im-close-button', modal.config.value.partClasses.closeButton]"
        icon="$close"
        variant="text"
        size="small"
        :aria-label="label()"
        @click="close"
    />
</template>
