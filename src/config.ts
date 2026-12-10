import { putConfig as put, resetConfig as reset } from '@inertiaui/modal-vue/headless'
import { markRaw } from 'vue'
import AlertDialog from './AlertDialog.vue'
import ModalLoading from './ModalLoading.vue'

// The headless entry of the original package has no dialog for confirm() and alert() and no loading panel.
const defaults = (): Record<string, unknown> => ({
    alertDialog: markRaw(AlertDialog),
    loading: markRaw(ModalLoading),
})

function applyDefaults(given: object = {}) {
    for (const [key, value] of Object.entries(defaults())) {
        if (!(key in given)) {
            put(key, value)
        }
    }
}

export const putConfig: typeof put = (key, value) => {
    put(key, value)

    // An object replaces the whole configuration with the original package's defaults.
    if (typeof key === 'object') {
        applyDefaults(key)
    }
}

export function resetConfig(): void {
    reset()
    applyDefaults()
}

applyDefaults()
