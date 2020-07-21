<template>
  <v-col class="text-center">
    <h1>Login</h1>
  </v-col>
</template>

<script>
export default {
  async mounted() {
    if (!this.$auth.loggedIn) await this.$auth.loginWith('google')
    else this.$router.push('/')
  },
}
</script>
