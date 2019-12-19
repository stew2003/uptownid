<template>
  <v-container grid-list-xl fluid>
    <v-row justify="center">
      <v-col cols="auto">
        <v-btn @click="login" class="info">Login with Google</v-btn>
      </v-col>
    </v-row>
  </v-container>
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
