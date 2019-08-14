<template>
  <v-container grid-list-xl fluid>
    <v-row>
      <v-col cols="12" lg="6">
        <AddAsset type="color" />
      </v-col>
      <v-col cols="12" lg="6">
        <AddAsset type="material" />
      </v-col>
    </v-row>
    <v-row>
      <v-col cols="12" lg="6">
        <RemoveAsset type="color" />
      </v-col>
      <v-col cols="12" lg="6">
        <RemoveAsset type="material" />
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import AddAsset from '@/components/assets/AddAsset.vue'
import RemoveAsset from '@/components/assets/RemoveAsset.vue'

export default {
  middleware: ['auth', 'verify'],
  components: {
    AddAsset,
    RemoveAsset
  },
  async fetch({ store, error }) {
    try {
      await store.dispatch('colors/get_colors')
      await store.dispatch('materials/get_materials')
    } catch (err) {
      console.error(err.response.data)
      error({
        message: err.response.data.message,
        statusCode: err.response.status
      })
    }
  }
}
</script>
