<script setup lang="ts">
const open = defineModel<boolean>('open', { required: true })
const props = defineProps<{ shoeId: number, variantIds: number[], encoded: string }>()

const toast = useToast()
const asset = useAssetUrl()
const form = reactive({ designName: '', creatorName: '', creatorEmail: '' })
const saving = ref(false)
const saved = ref<{ imagePath: string } | null>(null)

watch(open, (value) => { if (value) saved.value = null })

async function save() {
  saving.value = true
  try {
    saved.value = await $fetch('/api/gallery', {
      method: 'POST',
      body: { shoeId: props.shoeId, variantIds: props.variantIds, ...form }
    })
    form.designName = ''
  } catch (err) {
    toast.error(err, 'Could not save your design')
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <AppDialog v-model:open="open" :title="saved ? 'Saved to the gallery' : 'Save to the gallery'">
    <div v-if="saved" class="space-y-4">
      <img :src="asset(saved.imagePath)" alt="Your design" class="w-full rounded-xl bg-canvas">
      <div class="flex flex-wrap gap-2">
        <a :href="designImageUrl(shoeId, encoded, true)" class="btn-primary" download>Download image</a>
        <NuxtLink to="/gallery" class="btn-ghost" @click="open = false">See the gallery</NuxtLink>
      </div>
    </div>

    <form v-else class="space-y-4" @submit.prevent="save">
      <div>
        <label class="label" for="design-name">Design name</label>
        <input id="design-name" v-model="form.designName" class="field" maxlength="50" placeholder="Untitled">
      </div>
      <div>
        <label class="label" for="creator-name">Your name</label>
        <input id="creator-name" v-model="form.creatorName" class="field" maxlength="100" placeholder="Anonymous" autocomplete="name">
      </div>
      <div>
        <label class="label" for="creator-email">Email <span class="normal-case">(optional)</span></label>
        <input id="creator-email" v-model="form.creatorEmail" type="email" class="field" maxlength="200" autocomplete="email">
        <p class="mt-1 text-xs text-muted">Never shown publicly or shared. Only used if we need to credit you.</p>
      </div>
      <div class="flex justify-end gap-2 pt-2">
        <button type="button" class="btn-ghost" @click="open = false">Cancel</button>
        <button type="submit" class="btn-primary" :disabled="saving">{{ saving ? 'Saving…' : 'Save design' }}</button>
      </div>
    </form>
  </AppDialog>
</template>
