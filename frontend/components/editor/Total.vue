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
  data() {
    return {
      options: []
    }
  },
  computed: {
    total() {
      let total = this.$store.state.shoes.curShoe.price
      const colors = []
      this.$store.state.partMeta.all.forEach((meta) => {
        total += meta.price

        if (
          !colors.includes(meta.oid) &&
          meta.pmid !==
            this.$store.state.parts.saved.find((part) => part.pid === meta.pid)
              .defaultPmid
        ) {
          colors.push(meta.oid)
          const relatedOption = this.options.find(
            (option) => option.oid === meta.oid
          )
          total += this.$store.state.rings.all.find(
            (ring) => ring.rid === relatedOption.rid
          ).price
        }
      })

      return total

      // HOLIDAY SALE
      // return 150
    }
  },
  async fetch() {
    this.options = await this.$axios.$get('/options')
  }
}
</script>

<style></style>
