<script setup lang="ts">
import { ref } from 'vue'
import { useModal } from '../../src'

const modal = useModal()!
const name = ref('')
const message = ref('')
const required = [(value: string) => !!value || 'Required']

modal.guard(() => !!(name.value || message.value), 'Discard your message?')
</script>

<template>
    <v-form @submit.prevent="modal.resolve({ name, message }, { force: true })">
        <v-text-field v-model="name" label="Name" :rules="required" />
        <v-textarea v-model="message" label="Message" rows="3" />

        <div class="d-flex justify-end ga-2">
            <v-btn variant="text" @click="modal.close()">Cancel</v-btn>
            <v-btn type="submit" color="primary" variant="flat">Send</v-btn>
        </div>
    </v-form>
</template>
