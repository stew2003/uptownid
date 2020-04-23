<template>
  <v-app>
    <Snackbar />

    <v-content id="background" class="font">
      <v-row class="nav font" justify="center">
        <v-col cols="4" class="pl-3 text-center">
          <nuxt-link to="/gallery" exact>GALLERY</nuxt-link>
        </v-col>
        <v-col cols="3" class="text-center">
          <nuxt-link to="/" exact>LAB</nuxt-link>
        </v-col>
        <v-col cols="4" class="pr-3 text-center">
          <nuxt-link to="/faq" exact>FAQ</nuxt-link>
        </v-col>
      </v-row>
      <nuxt />
    </v-content>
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

<style scoped>
@font-face {
  font-family: 'Baron Neue';
  src: url('~assets/BaronNeue.woff') format('opentype');
}

#background {
  background-image: url('~assets/background.png');
  background-origin: content-box content-box;
  background-position: center center;
}

.white {
  background-color: white !important;
  background-image: none !important;
}

.font {
  font-family: 'Baron Neue';
  color: #cac6c7;
}

.nav {
  font-size: 20px;
}

@media screen and (min-width: 400px) {
  .nav {
    font-size: 30px;
  }
}

@media screen and (min-width: 600px) {
  .nav {
    font-size: 40px;
  }
}

@media screen and (min-width: 950px) {
  .nav {
    font-size: 60px;
  }
}

a {
  text-decoration: none;
  color: #cac6c7 !important;
}

a:hover {
  color: #4b4848 !important;
}

.nuxt-link-active {
  color: #4b4848 !important;
}
</style>
