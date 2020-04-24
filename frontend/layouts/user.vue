<template>
  <v-app>
    <v-content id="background" class="font">
      <v-row class="nav font" justify="center">
        <v-col cols="5" class="text-center">
          <nuxt-link to="/gallery" exact>gallery</nuxt-link>
        </v-col>
        <v-col cols="2" class="text-center">
          <nuxt-link to="/" exact>lab</nuxt-link>
        </v-col>
        <v-col cols="5" class="text-center">
          <nuxt-link to="/faq" exact>about us</nuxt-link>
        </v-col>
      </v-row>
      <nuxt />
    </v-content>
  </v-app>
</template>

<script>
export default {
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
  font-family: 'Coolvetica Rg';
  src: url('~assets/coolvetica-rg.woff') format('opentype');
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
  font-family: 'Coolvetica Rg';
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
    font-size: 50px;
  }
}

@media screen and (min-width: 950px) {
  .nav {
    font-size: 70px;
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
