<template>
  <div>
    <v-dialog v-model="dialog" persistent max-width="800">
      <template v-slot:activator="{ on }">
        <v-btn text fab small>
          <v-icon v-on="on">mdi-plus</v-icon>
        </v-btn>
      </template>
      <v-card>
        <v-card-title>New Option</v-card-title>
        <v-divider></v-divider>
        <v-form ref="newOption" lazy-validation>
          <v-card-text>
            <v-row>
              <v-col cols="12" sm="7">
                <v-text-field
                  v-model="friendlyName"
                  prepend-icon="mdi-eyedropper-variant"
                  :rules="nameRules"
                  label="Option Name"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" sm="5">
                <AssetSelect
                  v-model="ridData"
                  type="ring"
                  :rules="ringSelectRules"
                />
              </v-col>
            </v-row>
            <v-row>
              <v-col cols="10">
                <v-file-input
                  v-model="file"
                  :rules="fileRules"
                  accept="image/png"
                  label="Choose File"
                ></v-file-input>
              </v-col>
              <v-col cols="2" style="display: flex;">
                <div
                  style="max-width: 36px; width: 100%; height: auto; margin: auto;"
                >
                  <v-img :src="filePreview"></v-img>
                </div>
              </v-col>
            </v-row>
          </v-card-text>
          <v-divider></v-divider>
          <v-card-actions>
            <v-btn color="error" text @click="dialog = false">Close</v-btn>
            <v-spacer></v-spacer>
            <v-btn color="success" text @click="newOption">Save</v-btn>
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
import AssetSelect from '@/components/utils/AssetSelect.vue'

export default {
  name: 'NewOption',
  components: {
    AssetSelect
  },
  props: {
    rid: {
      type: Number,
      default: null
    }
  },
  data() {
    return {
      dialog: false,
      loading: false,
      snackbar: false,
      friendlyName: '',
      nameRules: [(v) => !!v || 'Option name is required'],
      ridData: this.rid,
      ringSelectRules: [(v) => !!v || `Ring selection is required`],
      file: null,
      fileRules: [
        (v) => !!v || 'File is required',
        (v) => (v !== null && v.type === 'image/png') || 'File must be a png'
      ],
      filePreview: ''
    }
  },
  watch: {
    file(info) {
      if (info && !info.isServerImage) {
        const reader = new FileReader()
        reader.readAsDataURL(this.file)
        reader.onload = () => {
          this.filePreview = reader.result
        }
        reader.onerror = () => {
          this.filePreview = require('~/assets/error.jpg')
        }
      }
    }
  },
  methods: {
    async newOption() {
      if (this.$refs.newOption.validate()) {
        try {
          this.loading = true
          await this.$store.dispatch('options/add_option', {
            rid: this.ridData,
            strictName: this.friendlyName
              .toLowerCase()
              .split(' ')
              .join('_'),
            friendlyName: this.friendlyName,
            file: this.file
          })
          this.loading = false
          this.dialog = false
          this.$store.commit('snackbar/SHOW', {
            message: 'Option Saved',
            color: 'success'
          })
          this.friendlyName = ''
          this.file = null
          this.filePreview = ''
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
