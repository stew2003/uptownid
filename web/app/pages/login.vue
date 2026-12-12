<script setup lang="ts">
useHead({ title: 'Admin sign in' })

const route = useRoute()
const base = useRuntimeConfig().app.baseURL
const { loggedIn } = useUserSession()
if (loggedIn.value) await navigateTo('/admin')

const errors: Record<string, string> = {
  'not-admin': 'That Google account isn’t an admin.',
  'oauth': 'Google sign-in didn’t complete. Try again.'
}
const error = computed(() => errors[String(route.query.error)] ?? null)
const isDev = import.meta.dev
</script>

<template>
  <div class="mx-auto flex max-w-sm flex-col items-center px-4 py-24 text-center">
    <img :src="`${base}logo.png`" alt="" class="mb-6 h-14">
    <h1 class="text-3xl">Admin</h1>
    <p class="mt-2 mb-8 text-sm text-muted">Sign in to manage shoes, materials and the gallery.</p>

    <p v-if="error" class="mb-4 w-full rounded-lg bg-accent/10 px-4 py-2 text-sm text-accent">{{ error }}</p>

    <!-- full page navigation: the OAuth flow is a server route, not an app page -->
    <a :href="`${base}auth/google`" class="btn-primary w-full py-3">
      <svg viewBox="0 0 24 24" class="size-4" aria-hidden="true"><path fill="currentColor" d="M21.35 11.1H12v3.2h5.35c-.5 2.4-2.6 3.7-5.35 3.7a6 6 0 1 1 3.9-10.55l2.3-2.3A9.25 9.25 0 1 0 12 21.25c5.3 0 9.6-3.8 9.6-9.25 0-.3 0-.6-.05-.9Z" /></svg>
      Continue with Google
    </a>
    <a v-if="isDev" :href="`${base}auth/dev`" class="mt-3 text-xs text-muted underline">Dev sign-in (local only)</a>
  </div>
</template>
