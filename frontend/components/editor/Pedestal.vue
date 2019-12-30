<template>
  <v-img
    :src="require('~/assets/shadow.png')"
    :width="600 * scale"
    :style="
      `position: absolute; left: 49.9%; top: ${top}%; transform: translateY(${134 *
        scale -
        4 * (2 / 3 - scale)}px) translate(-50%, -50%);`
    "
    contain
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
