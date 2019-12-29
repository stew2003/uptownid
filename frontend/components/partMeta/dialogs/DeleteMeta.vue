<template>
  <v-dialog v-model="dialog" persistent max-width="400">
    <template v-slot:activator="{ on }">
      <v-btn text fab small>
        <v-icon v-on="on">mdi-delete</v-icon>
      </v-btn>
    </template>
    <v-card>
      <v-card-title>Are You Sure You Want to Delete?</v-card-title>
      <v-divider></v-divider>
      <v-card-text>
        If this is the default for the part, you need to set a new one.
      </v-card-text>
      <v-divider></v-divider>
      <v-card-actions>
        <v-btn @click="dialog = false" color="error" text>No</v-btn>
        <v-spacer></v-spacer>
        <v-btn @click="deleteMeta" color="success" text>Yes</v-btn>
      </v-card-actions>

      <v-overlay :value="loading" absolute>
        <v-progress-circular indeterminate size="64"></v-progress-circular>
      </v-overlay>
    </v-card>
  </v-dialog>
</template>

<script>
export default {
  name: 'DeleteOption',
  props: {
    meta: {
      type: Object,
      required: true
    }
  },
  data() {
    return {
      dialog: false,
      loading: false,
      snackbar: false
    }
  },
  methods: {
    async deleteMeta() {
      try {
        this.loading = true
        await this.$store.dispatch('partMeta/delete_part_meta', this.meta.pmid)
        this.loading = false
        this.dialog = false
        this.$store.commit('snackbar/SHOW', {
          message: 'Meta Deleted',
          color: 'error'
        })
      } catch (err) {
        this.$nuxt.error({
          message: err.response.data.message,
          statusCode: err.response.status
        })
      }
    }
  }
}
</script>

<style></style>
