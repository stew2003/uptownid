<template>
  <v-layout row wrap justify-center align-center>
    <v-flex>
      <v-btn class="info" @click="login">Login with Google</v-btn>
    </v-flex>
  </v-layout>
</template>

<script>
export default {
  methods: {
    async login() {
      await this.$auth.loginWith('google')
    }
  }
}
</script>
