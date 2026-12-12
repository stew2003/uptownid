<script setup lang="ts">
/** Adds the design to the gallery, then downloads a high-res image of it. */
const open = defineModel<boolean>('open', { required: true })
const props = defineProps<{ shoeId: number, variantIds: number[], encoded: string }>()

const toast = useToast()
const form = reactive({ designName: '', creatorName: '', creatorEmail: '' })
const saving = ref(false)

async function save() {
  saving.value = true
  try {
    await $fetch('/api/gallery', {
      method: 'POST',
      body: { shoeId: props.shoeId, variantIds: props.variantIds, ...form }
    })
    const link = document.createElement('a')
    link.href = designImageUrl(props.shoeId, props.encoded, true)
    link.download = 'UptownIDLab.png'
    link.click()

    open.value = false
    form.designName = ''
    toast.show('Design Saved', 'success')
  } catch (err) {
    toast.error(err, 'Could not save your design')
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <AppDialog v-model:open="open" title="Save Design" wide>
    <p class="-mt-2 mb-4 text-sm text-answer">
      Download a high resolution image of your design and add it to the official UptownID gallery.
    </p>
    <form class="space-y-5" @submit.prevent="save">
      <label class="block">
        <span class="mb-1 block text-sm text-answer">Design Name (optional)</span>
        <input v-model="form.designName" class="field" maxlength="50">
      </label>
      <label class="block">
        <span class="mb-1 block text-sm text-answer">Your Name (optional)</span>
        <input v-model="form.creatorName" class="field" maxlength="100" autocomplete="name">
      </label>
      <label class="block">
        <span class="mb-1 block text-sm text-answer">Your Email (optional, never shown)</span>
        <input v-model="form.creatorEmail" type="email" class="field" maxlength="200" autocomplete="email">
      </label>
      <div class="flex justify-between border-t border-line pt-4 text-sm font-semibold tracking-wider uppercase">
        <button type="button" class="px-3 py-2 uppercase text-red-600 hover:bg-red-50" @click="open = false">Close</button>
        <button type="submit" class="px-3 py-2 uppercase text-green-600 hover:bg-green-50 disabled:opacity-50" :disabled="saving">
          {{ saving ? 'Saving…' : 'Save' }}
        </button>
      </div>
    </form>
  </AppDialog>
</template>
