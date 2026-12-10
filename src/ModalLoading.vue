<script setup lang="ts">
import { VSkeletonLoader } from 'vuetify/components/VSkeletonLoader'
import Modal from './Modal.vue'
</script>

<template>
    <Modal>
        <VSkeletonLoader class="im-loading" type="article" color="transparent" />
    </Modal>
</template>
