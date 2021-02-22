<template>
  <div>
    <v-dialog v-model="dialog" persistent max-width="800">
      <template v-slot:activator="{ on }">
        <v-btn text fab small>
          <v-icon v-on="on">mdi-pencil</v-icon>
        </v-btn>
      </template>
      <v-card>
        <v-card-title>Edit Preview</v-card-title>
        <v-divider></v-divider>
        <v-form ref="editPreview" lazy-validation>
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
                <ServerImage
                  v-if="preview.isServerImage"
                  :src="previewPreview"
                />
                <v-img v-else :src="previewPreview"></v-img>
              </v-col>
            </v-row>
          </v-card-text>
          <v-divider></v-divider>
          <v-card-actions>
            <v-btn @click="dialog = false" color="error" text>Close</v-btn>
            <v-spacer></v-spacer>
            <v-btn @click="editPreview" color="success" text>Save</v-btn>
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
import ServerImage from '@/components/utils/ServerImage.vue'
export default {
  name: 'EditPreview',
  components: { ServerImage },
  data() {
    return {
      dialog: false,
      loading: false,
      preview: {
        // eslint-disable-next-line no-useless-escape
        name: this.$store.state.shoes.curShoe.preview.replace(/^.*[\\\/]/, ''),
        type: 'image/png',
        isServerImage: true,
        src: this.$store.state.shoes.curShoe.preview
      },
      previewRules: [
        (v) => !!v || 'File is required',
        (v) => (v !== null && v.type === 'image/png') || 'File must be a png'
      ],
      previewPreview: `${
        this.$store.state.shoes.curShoe.preview
      }?${new Date().getTime()}`
    }
  },
  watch: {
    preview(info) {
      if (info && !info.isServerImage) {
        const reader = new FileReader()
        reader.readAsDataURL(this.file)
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
    async editPreview() {
      if (this.$refs.editPreview.validate()) {
        try {
          this.loading = true
          if (!this.preview.isServerImage) {
            await this.$store.dispatch('shoe/edit_preview', {
              preview: this.preview
            })
          }
          this.loading = false
          this.dialog = false
          this.$store.commit('snackbar/SHOW', {
            message: 'Preview Saved',
            color: 'success'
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
}
</script>

<style></style>
