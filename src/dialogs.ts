import { getConfig, visitModal, type AlertOptions, type ConfirmOptions } from '@inertiaui/modal-vue'
import { markRaw } from 'vue'
import AlertDialog from './AlertDialog.vue'

const dialog = markRaw(AlertDialog)

/** Opens the alert dialog on top of the open modals and resolves with the result it closes with. */
async function ask(props: Record<string, unknown>): Promise<unknown> {
    const modal = await visitModal(dialog, { props })

    return (await modal.closed).result
}

/** Asks the user in a dialog. Resolves to true once they confirm, and to false once they cancel or dismiss it. */
export async function confirm(options: string | ConfirmOptions): Promise<boolean> {
    const { confirmText, cancelText, ...props } = typeof options === 'string' ? { title: options } : options

    return (
        (await ask({
            ...props,
            actionText: confirmText ?? getConfig('confirmText'),
            cancelText: cancelText ?? getConfig('cancelText'),
        })) === true
    )
}

/** Tells the user something in a dialog. Resolves once they dismiss it. */
export async function alert(options: string | AlertOptions): Promise<void> {
    const { okText, ...props } = typeof options === 'string' ? { title: options } : options

    await ask({ ...props, actionText: okText ?? getConfig('okText') })
}
