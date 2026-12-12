<script setup lang="ts">
// The lab lives on the home page, as it did originally. Keep old /design links working.
definePageMeta({
  redirect: (to) => ({ path: '/', query: to.query, hash: '#lab' })
})
</script>

<template>
  <div />
</template>
