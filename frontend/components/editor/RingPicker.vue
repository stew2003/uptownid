<template>
  <div
    :style="
      `position: absolute; left: 50%; top: ${top}%; transform: translate(-50%, -50%);`
    "
  >
    <div
      :style="
        `display: flex; position: absolute; transform: translateX(${-470 *
          scale}px) translate(-50%, -50%);`
      "
    >
      <v-icon @click="prev" :size="80 * scale">mdi-chevron-double-up</v-icon>
    </div>
    <!-- <div style="display: flex;">
        <h1
          :style="
            `margin: auto; text-align: center; padding-bottom: 10px; font-size: ${1.2 *
              scale *
              60}px;`
          "
        >
          {{ ring.friendlyName }}
        </h1>
      </div> -->
    <div
      :style="
        `display: flex; position: absolute; transform: translateX(${470 *
          scale}px) translate(-50%, -50%);`
      "
    >
      <v-icon @click="prev" :size="80 * scale">mdi-chevron-double-down</v-icon>
    </div>
  </div>
</template>

<script>
export default {
  props: {
    value: {
      type: Number,
      required: true
    },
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
    rings() {
      return this.$store.state.rings.all
    },
    ring() {
      return this.$store.state.rings.all.find((ring) => ring.rid === this.value)
    },
    index() {
      return this.$store.state.rings.all.findIndex(
        (ring) => ring.rid === this.value
      )
    }
  },
  methods: {
    next() {
      let index = this.index
      index = index === this.rings.length - 1 ? 0 : index + 1
      this.$emit('input', this.rings[index].rid)
    },
    prev() {
      let index = this.index
      index = index === 0 ? this.rings.length - 1 : index - 1
      this.$emit('input', this.rings[index].rid)
    }
  }
}
</script>

<style></style>
