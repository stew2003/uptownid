<script setup lang="ts">
/** A modal built on the native <dialog> element (focus trap, Esc to close and backdrop for free). */
const open = defineModel<boolean>('open', { required: true })
defineProps<{ title: string, wide?: boolean }>()

const el = useTemplateRef<HTMLDialogElement>('el')
watch(open, (value) => {
  if (!el.value) return
  if (value && !el.value.open) el.value.showModal()
  if (!value && el.value.open) el.value.close()
})
onMounted(() => { if (open.value) el.value?.showModal() })
</script>

<template>
  <dialog
    ref="el"
    class="m-auto w-[calc(100%-2rem)] rounded-2xl bg-white p-0 text-ink shadow-2xl backdrop:bg-black/40 backdrop:backdrop-blur-sm"
    :class="wide ? 'max-w-4xl' : 'max-w-md'"
    @close="open = false"
    @click.self="open = false"
  >
    <div class="p-6">
      <div class="mb-4 flex items-start justify-between gap-4">
        <h2 class="text-2xl">{{ title }}</h2>
        <button type="button" class="-m-1 rounded-full p-1 text-muted hover:text-ink" aria-label="Close" @click="open = false">
          <svg viewBox="0 0 24 24" class="size-5" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6l12 12M18 6 6 18" /></svg>
        </button>
      </div>
      <slot />
    </div>
  </dialog>
</template>
