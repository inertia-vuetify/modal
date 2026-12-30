<script setup lang="ts">
import { VSkeletonLoader } from 'vuetify/components/VSkeletonLoader'
import Modal from './Modal.vue'
</script>

<template>
    <!-- The title and content of the page to come. The negative margins take back the margins of the
         bones, which then line up with the close button and the edges of the content. -->
    <Modal>
        <template #header>
            <VSkeletonLoader type="heading" color="transparent" width="60%" class="ma-n4" aria-hidden="true" />
        </template>

        <VSkeletonLoader class="im-loading ma-n4" type="paragraph" color="transparent" />
    </Modal>
</template>
