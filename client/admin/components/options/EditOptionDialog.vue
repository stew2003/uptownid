<template>
  <loading-dialog
    icon="mdi-pencil"
    icon-color="info"
    title="Edit Option"
    :loading="loading"
    @submit="editOption()"
  >
    <v-form ref="editOptionForm" lazy-validation>
      <v-row align="end">
        <v-col cols="12" sm="7">
          <friendly-name-input
            v-model="editableFriendlyName"
            label="Option Name"
          />
        </v-col>
        <v-col cols="12" sm="5">
          <asset-select v-model="editableRid" type="rings" />
        </v-col>
      </v-row>

      <file-input-preview v-model="file" :path="path" />
    </v-form>
  </loading-dialog>
</template>

<script>
import fileFromPath from '@/shared/fileFromPath'

export default {
  name: 'EditOptionDialog',
  props: {
    oid: {
      type: Number,
      required: true,
    },
    rid: {
      type: Number,
      required: true,
    },
    friendlyName: {
      type: String,
      required: true,
    },
    path: {
      type: String,
      required: true,
    },
  },
  data() {
    return {
      loading: false,

      editableFriendlyName: this.friendlyName,
      editableRid: this.rid,
      file: fileFromPath(this.path),
    }
  },
  methods: {
    // request to edit the option
    async editOption() {
      // attempt to vlaidate the from
      if (this.$refs.editOptionForm.validate()) {
        this.loading = true

        // call to the server and update store
        await this.$store.dispatch('options/edit', {
          oid: this.oid,
          rid: this.editableRid,
          strictName: this.editableFriendlyName
            .toLowerCase()
            .split(' ')
            .join('_'),
          friendlyName: this.editableFriendlyName,
          file: this.file.isSpacesImage ? this.file.src : this.file,
        })

        this.loading = false
      }
    },
  },
}
</script>
