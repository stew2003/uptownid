<template>
  <div
    :style="
      `position: absolute; width: 100%; left: 50%; top: ${top}%; transform: translateY(-${230 *
        scale}px) translate(-50%, -50%); text-align: center;`
    "
  >
    <h1 :style="`font-size: ${50 * scale}px;`">{{ friendlyName }}</h1>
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
    },
    oid: {
      type: Number,
      required: true
    }
  },
  data() {
    return {
      friendlyName: 'Touch any part to begin'
    }
  },
  watch: {
    oid: {
      handler(curOid) {
        if (curOid) {
          this.friendlyName = this.$store.state.options.all.find(
            (el) => el.oid === curOid
          ).friendlyName
        }
      },
      immediate: true
    }
  }
}
</script>

<style></style>
