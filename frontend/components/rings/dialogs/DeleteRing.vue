<template>
  <v-dialog v-model="dialog" persistent max-width="400">
    <template v-slot:activator="{ on }">
      <v-btn text fab small>
        <v-icon v-on="on">mdi-minus</v-icon>
      </v-btn>
    </template>
    <v-card>
      <v-card-title>Are You Sure You Want to Delete?</v-card-title>
      <v-divider></v-divider>
      <v-card-text>
        All colors that reference this ring will be deleted as well, along with
        all parts that reference those colors.
      </v-card-text>
      <v-divider></v-divider>
      <v-card-actions>
        <v-btn color="error" text @click="dialog = false">No</v-btn>
        <v-spacer></v-spacer>
        <v-btn color="success" text @click="deleteRing">Yes</v-btn>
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
    ring: {
      type: Object,
      required: true
    }
  },
  data() {
    return {
      dialog: false,
      loading: false
    }
  },
  methods: {
    async deleteRing() {
      try {
        this.loading = true
        await this.$store.dispatch('rings/remove_ring', this.ring.rid)
        this.loading = false
        this.dialog = false
        this.$store.commit('snackbar/SHOW', {
          message: 'Ring Deleted',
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
