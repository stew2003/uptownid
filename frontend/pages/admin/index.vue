<template>
  <v-container grid-list-xl fluid>
    <v-row>
      <v-col cols="12" lg="6">
        <v-btn class="info" to="/admin/management" nuxt>
          Manage Colors/Materials
        </v-btn>
        <v-btn to="/admin/shoe/add" class="info" nuxt>
          Add New Shoe
        </v-btn>
        <v-btn to="/admin/shoe/edit" class="info" nuxt>
          Edit Shoe
        </v-btn>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
export default {
  middleware: ['verify', 'auth'],
  methods: {
    async test() {
      const colors = await this.$nuxt.$axios.$get('/get/colors')
      console.log(colors)
    }
  }
}
</script>
