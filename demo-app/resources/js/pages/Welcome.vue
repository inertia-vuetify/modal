<script setup lang="ts">
import { confirm, Modal, ModalBtn } from '@inertia-vuetify/modal';
import { ref } from 'vue';
import { useTheme } from 'vuetify';

const theme = useTheme();

const links = [
    { label: 'Modal', href: '/profile' },
    { label: 'Top', href: '/profile', position: 'top' },
    { label: 'Bottom', href: '/profile', position: 'bottom' },
    { label: 'Slideover', href: '/profile', slideover: true },
    { label: 'Slideover left', href: '/profile', slideover: true, position: 'left' },
    { label: 'Slideover bottom', href: '/profile', slideover: true, position: 'bottom' },
    { label: 'Fullscreen on phones', href: '/profile', fullscreenBelow: 'sm' },
    { label: 'Sheet on phones', href: '/profile', sheetBelow: 'sm' },
    { label: 'Close explicitly', href: '/profile', closeExplicitly: true },
    { label: 'No outside close', href: '/profile', closeOnClickOutside: false },
    { label: 'Navigate', href: '/profile', navigate: true },
    { label: 'Prefetched', href: '/profile', prefetch: true },
    { label: 'Prefetched navigate', href: '/profile', prefetch: true, navigate: true },
    { label: 'Instant', href: '/slow', instant: true },
    { label: 'Nested', href: '/nested' },
    { label: 'Nested navigate', href: '/nested', navigate: true },
    { label: 'Long content', href: '/long' },
    { label: 'Stats', href: '/stats' },
    { label: 'Local', href: '#local' },
] as const;

const confirmed = ref<boolean>();

async function ask() {
    confirmed.value = await confirm({
        title: 'Delete the profile?',
        description: 'This demo keeps it.',
        confirmText: 'Delete',
        variant: 'destructive',
    });
}
</script>

<template>
    <v-app>
        <v-app-bar title="Inertia Modal Vuetify">
            <template #append>
                <v-btn icon="mdi-theme-light-dark" aria-label="Toggle theme" @click="theme.toggle()" />
            </template>
        </v-app-bar>

        <v-main>
            <v-container style="min-height: 200vh">
                <div class="d-flex flex-wrap ga-3">
                    <ModalBtn v-for="{ label, ...link } in links" :key="label" v-bind="link">{{ label }}</ModalBtn>
                    <v-btn @click="ask">Confirm</v-btn>
                </div>

                <p v-if="confirmed !== undefined" class="mt-4">{{ confirmed ? 'Confirmed' : 'Cancelled' }}</p>
            </v-container>
        </v-main>

        <Modal name="local" title="Local">
            <p>Rendered without a route.</p>

            <template #footer="{ close }">
                <v-btn color="primary" @click="close">Done</v-btn>
            </template>
        </Modal>
    </v-app>
</template>
