<template>
  <v-snackbar v-model="showing" :timeout="2000" :color="color" top>
    <span class="white--text">{{ message }} </span>
    <v-btn @click="snackbar = false" color="white" text>Close</v-btn>
  </v-snackbar>
</template>

<script>
export default {
  computed: {
    showing: {
      get() {
        return this.$store.state.snackbar.showing
      },
      set() {
        this.$store.commit('snackbar/HIDE')
      }
    },
    message() {
      return this.$store.state.snackbar.message
    },
    color() {
      return this.$store.state.snackbar.color
    }
  }
}
</script>
