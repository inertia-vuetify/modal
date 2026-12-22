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

import type { HeadlessModal, ModalLink } from '@inertiaui/modal-vue/headless'
import type { VBtn } from 'vuetify/components/VBtn'
import ModalComponent from './Modal.vue'
import ModalBtnComponent from './ModalBtn.vue'

// Modal hands its attributes to HeadlessModal, so it takes that component's props and listeners as well.
export const Modal = ModalComponent as unknown as new () => InstanceType<typeof ModalComponent> & {
    $props: InstanceType<typeof HeadlessModal>['$props']
}

type ModalLinkProps = Omit<InstanceType<typeof ModalLink>['$props'], 'as'>

// ModalBtn hands its attributes to ModalLink, which takes its own props and passes the others to the button.
export const ModalBtn = ModalBtnComponent as unknown as new () => InstanceType<typeof ModalBtnComponent> & {
    $props: ModalLinkProps & Omit<InstanceType<typeof VBtn>['$props'], keyof ModalLinkProps>
}

export { putConfig, resetConfig } from './config'
export { getMaxWidth } from './maxWidth'
export { ModalDescription, ModalFooter, ModalHeader, ModalTitle } from './ModalParts'
