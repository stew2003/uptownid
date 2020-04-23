<template>
  <div
    :style="
      `position: absolute; width: 100%; left: 50%; top: ${top}%; transform: translateY(${200 *
        scale}px) translate(-50%, -50%);`
    "
  >
    <v-row align-content="center" justify="center">
      <div style="display: flex;">
        <v-btn
          @click="prev"
          text
          large
          style="margin: auto; margin-right: 0;"
          color="#cac6c7"
        >
          <v-icon>mdi-chevron-left</v-icon>
        </v-btn>
      </div>
      <div style="display: flex;">
        <h1
          :style="
            `margin: auto; text-align: center; padding-bottom: 10px; font-size: ${1.2 *
              scale *
              60}px;`
          "
        >
          {{ ring.friendlyName }}
        </h1>
      </div>
      <div style="display: flex;">
        <v-btn
          @click="next"
          text
          large
          style="margin: auto; margin-left: 0;"
          color="#cac6c7"
        >
          <v-icon>mdi-chevron-right</v-icon>
        </v-btn>
      </div>
    </v-row>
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
