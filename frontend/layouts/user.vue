<template>
  <v-app>
    <Snackbar />

    <NavBar />

    <v-main class="font white">
      <nuxt />
    </v-main>
  </v-app>
</template>

<script>
import Snackbar from '@/components/utils/Snackbar.vue'
import NavBar from '../components/utils/NavBar.vue'

export default {
  components: {
    Snackbar,
    NavBar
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

.nav-item {
  text-align: center;
  vertical-align: text-top;
  padding-top: 0;
}

.nav {
  font-size: 20px;
}

.nav-header {
  padding-top: 20px;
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
  color: #cac6c7 !important;
}

a:hover {
  color: #4b4848 !important;
}

.nuxt-link-active {
  color: #4b4848 !important;
}

.nav-dark {
  background-color: #dadada;
}
</style>
