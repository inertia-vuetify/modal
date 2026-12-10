<script setup lang="ts">
import { getConfig, useModal } from '@inertiaui/modal-vue'
import { useLocale } from 'vuetify'
import { VBtn } from 'vuetify/components/VBtn'

const modal = useModal()!
const { t } = useLocale()

// The original package's default label is English; Vuetify's locale translates it unless the app set its own.
const label = () => {
    const closeLabel = getConfig('closeLabel') as string

    return closeLabel === 'Close' ? t('$vuetify.close') : closeLabel
}
</script>

<template>
    <VBtn
        :class="['im-close-button', modal.config.value.partClasses.closeButton]"
        icon="$close"
        variant="text"
        size="small"
        :aria-label="label()"
        @click="modal.close('close-button')"
    />
</template>
