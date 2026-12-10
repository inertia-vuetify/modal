import { putConfig as put, resetConfig as reset } from '@inertiaui/modal-vue'
import { markRaw } from 'vue'
import { confirm } from './dialogs'
import ModalLoading from './ModalLoading.vue'

// The original package's defaults for these options are its own Tailwind components.
const defaults = (): Record<string, unknown> => ({
    confirm: (message: string) => confirm(message),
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
