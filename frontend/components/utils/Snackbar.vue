<template>
  <v-snackbar v-model="showing" :timeout="8000" :color="color" top>
    <span class="white--text h6">{{ message }} </span>

    <template v-slot:action="{ attrs }">
      <v-btn v-bind="attrs" @click="snackbar = false" color="white" text>
        Close
      </v-btn>
    </template>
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
