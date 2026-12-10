export {
    alert,
    confirm,
    Deferred,
    flushPrefetchedModals,
    getConfig,
    HeadlessModal,
    InfiniteScroll,
    ModalLink,
    ModalRoot,
    prefetch,
    useModal,
    useModalStack,
    visitModal,
    WhenVisible,
    withModal,
} from '@inertiaui/modal-vue/headless'
export type * from '@inertiaui/modal-vue/headless'

import type { HeadlessModal } from '@inertiaui/modal-vue/headless'
import ModalComponent from './Modal.vue'

// Modal hands its attributes to HeadlessModal, so it takes that component's props and listeners as well.
export const Modal = ModalComponent as unknown as new () => InstanceType<typeof ModalComponent> & {
    $props: InstanceType<typeof HeadlessModal>['$props']
}

export { putConfig, resetConfig } from './config'
export { getMaxWidth } from './maxWidth'
export { default as ModalBtn } from './ModalBtn.vue'
export { ModalDescription, ModalFooter, ModalHeader, ModalTitle } from './ModalParts'
