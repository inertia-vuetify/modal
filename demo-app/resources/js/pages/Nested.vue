<script setup lang="ts">
import { Modal, ModalBtn, type ModalCloseEvent } from '@inertia-vuetify/modal';
import { ref } from 'vue';

const picked = ref<string>();

function onPicked({ result }: ModalCloseEvent) {
    if (typeof result === 'string') {
        picked.value = result;
    }
}
</script>

<template>
    <Modal title="Nested">
        <div class="d-flex flex-wrap ga-2">
            <ModalBtn href="/profile" color="primary">Open profile</ModalBtn>
            <ModalBtn href="/profile" navigate>Open profile in URL</ModalBtn>
            <ModalBtn href="/pick" @close="onPicked">Pick a color</ModalBtn>
        </div>

        <p v-if="picked" class="mt-4">Picked {{ picked }}</p>
    </Modal>
</template>
