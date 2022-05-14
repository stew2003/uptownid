<template>
  <nav style="width: 100%; z-index: 100;">
    <v-container class="pa-0">
      <v-row justify="center" class="nav-header">
        <v-img
          :src="require('~/assets/logo.png')"
          class="nav-header-item"
        ></v-img>
      </v-row>
      <v-row justify="center" fixed>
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
    </v-container>
  </nav>
</template>

<script>
export default {
  name: 'NavBar'
}
</script>
