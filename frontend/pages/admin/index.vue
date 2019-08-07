<template>
  <v-container app grid-list-xl fluid>
    <v-layout row wrap>
      <v-flex xs12 lg6>
        <v-btn class="info" nuxt @click="test">
          Manage Colors/Materials
        </v-btn>
        <v-btn to="/admin/shoe/add" class="info" nuxt>
          Add New Shoe
        </v-btn>
        <v-btn to="/admin/shoe/edit" class="info" nuxt>
          Edit Shoe
        </v-btn>
      </v-flex>
    </v-layout>
  </v-container>
</template>

<script>
export default {
  middleware: ['auth'],
  methods: {
    async test() {
      const colors = await this.$nuxt.$axios.$get('/get/colors')
      console.log(colors)
    }
  }
}
</script>
