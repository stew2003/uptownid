<template>
  <div
    :style="
      `position: absolute; left: 50%; top: ${top}%; transform: translateY(${300 *
        scale}px) translate(-50%, -50%);`
    "
  >
    <h1 :style="`font-size: ${50 * scale}px;`">${{ total }}</h1>
  </div>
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
  },
  computed: {
    total() {
      // let total = this.$store.state.shoes.curShoe.price
      // this.$store.state.partMeta.all.forEach((meta) => {
      //   total += meta.price
      // })
      // return total

      // HOLIDAY SALE
      return 150
    }
  }
}
</script>

<style></style>
