<template>
  <div>
    <v-dialog v-model="dialog" persistent max-width="800">
      <template v-slot:activator="{ on }">
        <v-btn v-on="on" text>
          Add a preview
          <v-icon>mdi-plus</v-icon>
        </v-btn>
      </template>
      <v-card>
        <v-card-title>New Preview</v-card-title>
        <v-divider></v-divider>
        <v-form ref="newPreview" lazy-validation>
          <v-card-text>
            <v-row>
              <v-col cols="12">
                <v-file-input
                  v-model="preview"
                  :rules="previewRules"
                  accept="image/png"
                  label="Choose File"
                ></v-file-input>
              </v-col>
            </v-row>
            <v-row>
              <v-col cols="12" style="display: flex;">
                <v-img :src="previewPreview"></v-img>
              </v-col>
            </v-row>
          </v-card-text>
          <v-divider></v-divider>
          <v-card-actions>
            <v-btn @click="dialog = false" color="error" text>Close</v-btn>
            <v-spacer></v-spacer>
            <v-btn @click="newPreview" color="success" text>Save</v-btn>
          </v-card-actions>
        </v-form>

        <v-overlay :value="loading" absolute>
          <v-progress-circular indeterminate size="64"></v-progress-circular>
        </v-overlay>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
export default {
  name: 'NewPreview',
  data() {
    return {
      dialog: false,
      loading: false,
      preview: null,
      previewRules: [
        (v) => !!v || 'File is required',
        (v) => (v !== null && v.type === 'image/png') || 'File must be a png'
      ],
      previewPreview: ''
    }
  },
  watch: {
    preview(info) {
      if (info && !info.isServerImage) {
        const reader = new FileReader()
        reader.readAsDataURL(this.preview)
        reader.onload = () => {
          this.previewPreview = reader.result
        }
        reader.onerror = () => {
          this.previewPreview = require('~/assets/error.jpg')
        }
      }
    }
  },
  methods: {
    async newPreview() {
      if (this.$refs.newPreview.validate()) {
        try {
          this.loading = true
          await this.$store.dispatch('shoes/edit_preview', this.preview)
          this.loading = false
          this.dialog = false
          this.$store.commit('snackbar/SHOW', {
            message: 'Preview Saved',
            color: 'success'
          })
          this.preview = null
          this.previewPreview = ''
        } catch (err) {
          this.$nuxt.error({
            message: err.response.data.message,
            statusCode: err.response.status
          })
        }
      }
    }
  }
}
</script>

<style></style>
