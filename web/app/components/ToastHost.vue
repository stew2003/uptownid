<script setup lang="ts">
const { toasts, dismiss } = useToast()
const tones = {
  info: 'bg-ink text-white',
  success: 'bg-emerald-600 text-white',
  error: 'bg-accent text-white'
}
</script>

<template>
  <div class="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex flex-col items-center gap-2 px-4" aria-live="polite">
    <TransitionGroup
      enter-from-class="translate-y-2 opacity-0"
      leave-to-class="opacity-0"
      enter-active-class="transition duration-200"
      leave-active-class="transition duration-200"
    >
      <button
        v-for="t in toasts"
        :key="t.id"
        type="button"
        class="pointer-events-auto rounded-full px-5 py-2.5 text-sm font-medium shadow-lg"
        :class="tones[t.tone]"
        @click="dismiss(t.id)"
      >
        {{ t.message }}
      </button>
    </TransitionGroup>
  </div>
</template>
