import { useModal, type ModalPart } from '@inertiaui/modal-vue/headless'
import { defineComponent, h, inject, onBeforeUnmount, onMounted, type Component, type InjectionKey } from 'vue'
import { VCardActions, VCardItem, VCardSubtitle, VCardTitle } from 'vuetify/components/VCard'

/** Which of the title and description a modal renders, so its dialog only references ids that exist. */
export const labelsKey: InjectionKey<{ title: boolean; description: boolean }> = Symbol('inertia-vuetify-modal-labels')

/**
 * A part of the modal's card: the Vuetify card part with the part's `im-` class, its `partClasses`,
 * and for the title and description the id that names or describes the dialog.
 */
function part(name: string, component: Component, key: ModalPart) {
    return defineComponent({
        name,
        inheritAttrs: false,
        setup(_, { attrs, slots }) {
            const modal = useModal()
            const labels = key === 'title' || key === 'description' ? inject(labelsKey, null) : null
            const label = key as 'title' | 'description'

            onMounted(() => labels && (labels[label] = true))
            onBeforeUnmount(() => labels && (labels[label] = false))

            return () => {
                const config = modal?.config.value
                const id = key === 'title' ? modal?.titleId : key === 'description' ? modal?.descriptionId : undefined

                return h(
                    component,
                    {
                        ...attrs,
                        // After the attrs: the dialog references this id.
                        ...(id && { id }),
                        // Vuetify cuts a card's title and subtitle off after one line.
                        class: [
                            `im-${config?.slideover ? 'slideover' : 'modal'}-${key}`,
                            labels && 'text-wrap',
                            config?.partClasses[key],
                            attrs.class,
                        ],
                    },
                    slots,
                )
            }
        },
    })
}

export const ModalHeader = part('ModalHeader', VCardItem, 'header')
export const ModalTitle = part('ModalTitle', VCardTitle, 'title')
export const ModalDescription = part('ModalDescription', VCardSubtitle, 'description')
export const ModalFooter = part('ModalFooter', VCardActions, 'footer')
