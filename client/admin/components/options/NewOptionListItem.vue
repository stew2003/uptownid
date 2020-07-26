<template>
  <v-list-item class="px-0 py-1">
    <loading-dialog
      icon="mdi-plus"
      icon-color="primary"
      title="New Option"
      :loading="loading"
      @submit="newOption()"
    >
      <v-form ref="newOptionForm" lazy-validation>
        <v-row align="end">
          <v-col cols="12" sm="7">
            <friendly-name-input v-model="friendlyName" label="Option Name" />
          </v-col>
          <v-col cols="12" sm="5">
            <asset-select v-model="optionRid" type="rings" />
          </v-col>
        </v-row>

        <file-input-preview v-model="file" />
      </v-form>
    </loading-dialog>
  </v-list-item>
</template>

<script>
export default {
  name: 'NewOptionListItem',
  props: {
    rid: {
      type: Number,
      required: true,
    },
  },
  data() {
    return {
      loading: false,

      friendlyName: '',
      optionRid: this.rid,
      file: null,
    }
  },
  methods: {
    // request to create a new option
    async newOption() {
      // attempt to vlaidate the from
      if (this.$refs.newOptionForm.validate()) {
        this.loading = true

        // call to the server and update store
        await this.$store.dispatch('options/add', {
          rid: this.optionRid,
          strictName: this.friendlyName.toLowerCase().split(' ').join('_'),
          friendlyName: this.friendlyName,
          file: this.file,
        })

        this.loading = false

        // reset the form
        this.friendlyName = ''
        this.optionRid = this.rid
        this.file = null
        this.$refs.newOptionForm.resetValidation()
      }
    },
  },
}
</script>
