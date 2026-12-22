<script setup lang="ts">
import { ref } from 'vue'
import type { SubmitEventPromise } from 'vuetify'
import { useModal } from '../../src'

const modal = useModal()!
const name = ref('')
const message = ref('')
const required = [(value: string) => !!value || 'Required']

modal.guard(() => !!(name.value || message.value), 'Discard your message?')

async function submit(event: SubmitEventPromise) {
    if ((await event).valid) {
        modal.resolve({ name: name.value, message: message.value }, { force: true })
    }
}
</script>

<template>
    <v-form @submit.prevent="submit">
        <v-text-field v-model="name" label="Name" :rules="required" />
        <v-textarea v-model="message" label="Message" rows="3" />

        <div class="d-flex justify-end ga-2">
            <v-btn variant="text" @click="modal.close()">Cancel</v-btn>
            <v-btn type="submit" color="primary" variant="flat">Send</v-btn>
        </div>
    </v-form>
</template>
