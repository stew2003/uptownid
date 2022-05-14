<template>
  <v-app>
    <Snackbar />

    <v-main class="font white">
      <nuxt />
    </v-main>
  </v-app>
</template>

<script>
import Snackbar from '@/components/utils/Snackbar.vue'

export default {
  components: {
    Snackbar
  },
  methods: {
    async logout() {
      await this.$auth.logout()
      this.$router.push('/')
    }
  }
}
</script>

<style>
@font-face {
  font-family: 'Coolvetica Rg';
  src: url('~assets/coolvetica-rg.woff') format('opentype');
}

.white {
  background-color: white !important;
  background-image: none !important;
}

.font,
.font > div,
.font > p,
.font > h1,
.font > h2,
.font > h3,
.font > h4,
.font > h5,
.font > h6,
.font > span {
  font-family: 'Coolvetica Rg' !important;
  color: #4b4848 !important;
}
</style>
