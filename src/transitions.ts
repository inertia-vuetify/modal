import { Transition } from 'vue'

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * A `v-dialog` transition played with the Web Animations API: the panel enters from the `hidden`
 * keyframe and leaves to it. Vuetify only ships short slide transitions, and its own dialog
 * transition cannot skip the entrance, which `skipEnter` does once.
 */
export function panelTransition(hidden: () => Keyframe, skipEnter = false) {
    // Like Vuetify's own transitions, fade instead of moving when motion is reduced.
    const from = () => (reducedMotion() ? { opacity: 0 } : hidden())

    return {
        component: Transition,
        css: false,
        onEnter(el: Element, done: () => void) {
            if (skipEnter) {
                skipEnter = false
                return done()
            }

            animate(el, [from(), {}], 225, 'cubic-bezier(0, 0, 0.2, 1)', done)
        },
        onLeave: (el: Element, done: () => void) => animate(el, [{}, from()], 195, 'cubic-bezier(0.4, 0, 1, 1)', done),
    }
}

function animate(el: Element, keyframes: Keyframe[], duration: number, easing: string, done: () => void) {
    // Vue treats an argument passed to done() as a cancellation.
    el.animate(keyframes, { duration, easing }).finished.then(
        () => done(),
        () => done(),
    )
}
