<script setup lang="ts">
import { Modal, useModal } from '@inertia-vuetify/modal';
import { useForm } from '@inertiajs/vue3';

const props = defineProps<{ name: string; bio: string }>();

const form = useForm({ name: props.name, bio: props.bio });

useModal()?.guard(() => form.isDirty, 'Discard your changes?');
</script>

<template>
    <Modal title="Profile">
        <v-form id="profile-form" @submit.prevent="form.put('/profile')">
            <v-text-field v-model="form.name" label="Name" :error-messages="form.errors.name" />
            <v-textarea v-model="form.bio" label="Bio" rows="3" :error-messages="form.errors.bio" />
        </v-form>

        <template #footer="{ close }">
            <v-btn variant="text" @click="close">Cancel</v-btn>
            <v-btn type="submit" form="profile-form" color="primary" :loading="form.processing">Save</v-btn>
        </template>
    </Modal>
</template>
