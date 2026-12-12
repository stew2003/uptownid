<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })
useHead({ title: 'Admins' })

interface Admin { id: number, email: string, name: string | null }

const { run } = useAdmin()
const { user } = useUserSession()
const { data, refresh } = await useFetch<{ admins: Admin[], bootstrap: string[] }>('/api/admin/admins', {
  default: () => ({ admins: [], bootstrap: [] })
})

const email = ref('')
async function add() {
  if (await run(() => $fetch('/api/admin/admins', { method: 'POST', body: { email: email.value } }), 'Added')) {
    email.value = ''
    await refresh()
  }
}
async function remove(admin: Admin) {
  if (!confirm(`Remove ${admin.email}?`)) return
  if (await run(() => $fetch(`/api/admin/admins/${admin.id}`, { method: 'DELETE' }), 'Removed')) await refresh()
}
</script>

<template>
  <div class="max-w-2xl">
    <h1 class="mb-2 text-3xl">Admins</h1>
    <p class="mb-8 text-sm text-muted">These Google accounts can sign in and edit the site.</p>

    <form class="mb-6 flex gap-2" @submit.prevent="add">
      <input v-model="email" type="email" required placeholder="name@gmail.com" class="field flex-1" aria-label="Email">
      <button class="btn-primary">Add</button>
    </form>

    <ul class="card divide-y divide-line">
      <li v-for="email in data.bootstrap" :key="'b' + email" class="flex items-center gap-3 px-4 py-3 text-sm">
        <span class="flex-1 truncate">{{ email }}</span>
        <span class="text-xs text-muted" title="Set with NUXT_ADMIN_EMAILS; change it in the environment">from env</span>
      </li>
      <li v-for="admin in data.admins" :key="admin.id" class="flex items-center gap-3 px-4 py-3 text-sm">
        <span class="flex-1 truncate">{{ admin.email }}</span>
        <span v-if="admin.email === user?.email" class="text-xs text-muted">you</span>
        <button v-else type="button" class="text-xs text-accent underline" @click="remove(admin)">Remove</button>
      </li>
    </ul>
  </div>
</template>
