<template>
  <v-img
    contain
    :src="require('~/assets/shadow.png')"
    :width="750 * scale"
    :style="
      `position: absolute; left: 49.9%; top: ${top}%; transform: translateY(${120 *
        scale}px) translate(-50%, -50%); opacity: 0.55;`
    "
  ></v-img>
</template>

<script>
export default {
  props: {
    scale: {
      type: Number,
      default: 1
    },
    top: {
      type: Number,
      default: 50
    }
  }
}
</script>

<style></style>
