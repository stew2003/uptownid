<template>
  <div
    @click="toCheckout()"
    :style="
      `position: absolute; left: 50%; top: ${top}%; transform: translateY(${470 *
        scale}px) translate(-50%, -50%); text-align: center; display: flex; align-items: center;`
    "
    class="checkout"
  >
    <h1 :style="`font-size: ${60 * scale}px;`">
      $
    </h1>
    <h1 :style="`font-size: ${50 * scale}px; margin-left: 3px;`">
      checkout
    </h1>

    <v-dialog v-model="dialog" persistent max-width="400">
      <v-card>
        <v-card-title class="text-h6">
          Are you sure you want to checkout?
        </v-card-title>
        <v-divider></v-divider>
        <v-card-text class="mt-5">
          Rubber soles are the only part of the shoe we do not recommend
          painting. The finish will come off with repeated wear.
        </v-card-text>
        <v-divider></v-divider>
        <v-card-actions>
          <v-btn @click="dialog = false" color="error" text>No</v-btn>
          <v-spacer></v-spacer>
          <v-btn @click="$router.push('/cart')" color="success" text>
            Yes
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
export default {
  name: 'Checkout',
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
      dialog: false
    }
  },
  methods: {
    toCheckout() {
      const solePart = this.$store.state.parts.saved.find(
        (part) => part.strictName === 'sole'
      )
      const curSolePm = this.$store.state.partMeta.all.find(
        (meta) => meta.pid === solePart.pid
      )

      if (solePart.defaultPmid !== curSolePm.pmid) {
        this.dialog = true
        return
      }

      this.$router.push('/cart')
    }
  }
}
</script>

<style scoped>
.checkout {
  text-decoration: none;
  color: #cac6c7 !important;
}

.checkout:hover {
  color: #70dc4f !important;
  cursor: pointer;
}
</style>
