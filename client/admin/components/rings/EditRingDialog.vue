<template>
  <loading-dialog
    icon="mdi-circle-edit-outline"
    icon-color="info"
    title="Edit Ring"
    :loading="loading"
    @submit="editRing()"
  >
    <v-form ref="editRingForm" lazy-validation>
      <v-row align="end">
        <v-col cols="12">
          <friendly-name-input
            v-model="editableFriendlyName"
            label="Ring Name"
          />
        </v-col>
      </v-row>
    </v-form>
  </loading-dialog>
</template>

<script>
export default {
  name: 'EditRingDialog',
  props: {
    rid: {
      type: Number,
      required: true,
    },
    friendlyName: {
      type: String,
      required: true,
    },
  },
  data() {
    return { loading: false, editableFriendlyName: this.friendlyName }
  },
  methods: {
    // request to edit the ring
    async editRing() {
      // attempt to vlaidate the from
      if (this.$refs.editRingForm.validate()) {
        this.loading = true

        // call to the server and update store
        await this.$store.dispatch('rings/edit', {
          rid: this.rid,
          strictName: this.editableFriendlyName
            .toLowerCase()
            .split(' ')
            .join('_'),
          friendlyName: this.editableFriendlyName,
        })

        this.loading = false
      }
    },
  },
}
</script>
