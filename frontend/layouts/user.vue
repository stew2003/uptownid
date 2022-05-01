<template>
  <v-app>
    <Snackbar />

    <v-main id="background" class="font">
      <v-row justify="center" class="nav-header">
        <v-img
          :src="require('~/assets/logo.png')"
          class="nav-header-item"
        ></v-img>
      </v-row>
      <v-row justify="center">
        <v-col cols="12" md="8">
          <v-row class="nav font" justify="center">
            <v-col cols="4" class="nav-item">
              <nuxt-link to="/gallery" exact>gallery</nuxt-link>
            </v-col>
            <v-col cols="2" class="nav-item">
              <nuxt-link to="/" exact>lab</nuxt-link>
            </v-col>
            <!-- <v-col cols="2" class="nav-item">
              <nuxt-link to="/shop" exact>shop</nuxt-link>
            </v-col> -->
            <v-col cols="4" class="nav-item">
              <nuxt-link to="/about" exact>info</nuxt-link>
            </v-col>
          </v-row>
        </v-col>
      </v-row>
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

#background {
  background-image: url('~assets/background.png');
  background-origin: content-box content-box;
  background-position: center center;
  /* background-color: black; */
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

.nav-item {
  text-align: center;
  vertical-align: text-top;
  padding-top: 0;
}

.nav {
  font-size: 20px;
}

.nav-header {
  padding-top: 25px;
  min-height: 40px;
}

.nav-header-item {
  max-width: 40px;
}

@media screen and (min-width: 400px) {
  .nav {
    font-size: 30px;
  }

  .nav-header-item {
    max-width: 60px;
  }

  .nav-header {
    min-height: 60px;
  }
}

@media screen and (min-width: 600px) {
  .nav {
    font-size: 50px;
  }

  .nav-header-item {
    max-width: 70px;
  }

  .nav-header {
    min-height: 70px;
  }
}

a {
  text-decoration: none;
  color: #4b4848 !important;
}

a:hover {
  text-decoration: underline;
  text-decoration-thickness: 3px;
  color: black !important;
}

.nuxt-link-active {
  text-decoration: underline;
  text-decoration-thickness: 3px;
  color: black !important;
}
</style>
