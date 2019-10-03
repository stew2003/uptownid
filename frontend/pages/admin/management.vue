<template>
  <v-container grid-list-xl fluid>
    <v-row>
      <v-col cols="12" lg="6">
        <AddAsset type="option" />
      </v-col>
      <v-col cols="12" lg="6">
        <RemoveAsset type="option" />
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
      await store.dispatch('options/get_options')
    } catch (err) {
      error({
        message: err.response.data.message,
        statusCode: err.response.status
      })
    }
  }
}
</script>
