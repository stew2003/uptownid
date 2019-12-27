<template>
  <v-app>
    <v-content class="background font">
      <v-row class="nav font" justify="center">
        <v-col cols="4" class="pl-3 text-center">
          <nuxt-link to="/admin" exact>ADMIN</nuxt-link>
        </v-col>
        <v-col cols="3" class="text-center">
          <nuxt-link to="/admin/editor" exact>LAB</nuxt-link>
        </v-col>
        <v-col cols="4" class="pr-3 text-center">
          <nuxt-link to="/" exact>HOME</nuxt-link>
        </v-col>
      </v-row>
      <nuxt />
    </v-content>
  </v-app>
</template>

<script>
export default {
  data() {
    return {
      hoverLeft: false,
      hoverCenter: false,
      hoverRight: false
    }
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

.background {
  background-image: url('~assets/background.png');
  background-origin: content-box content-box;
  background-position: center center;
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
  color: #cac6c7;
}

a:hover {
  color: #4b4848;
}

.nuxt-link-active {
  color: #4b4848;
}
</style>
