<template>
  <v-dialog v-model="dialog" persistent max-width="800">
    <template v-slot:activator="{ on }">
      <v-btn text fab small>
        <v-icon v-on="on">mdi-pencil</v-icon>
      </v-btn>
    </template>
    <v-card>
      <v-card-title>Edit Option</v-card-title>
      <v-divider></v-divider>
      <v-form ref="editOption" lazy-validation>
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
              <AssetSelect v-model="rid" type="ring" :rules="ringSelectRules" />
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
                <ServerImage v-if="file.isServerImage" :src="filePreview" />
                <v-img v-else :src="filePreview"></v-img>
              </div>
            </v-col>
          </v-row>
        </v-card-text>
        <v-divider></v-divider>
        <v-card-actions>
          <v-btn color="error" text @click="dialog = false">Close</v-btn>
          <v-spacer></v-spacer>
          <v-btn color="success" text @click="editOption">Save</v-btn>
        </v-card-actions>
      </v-form>

      <v-overlay :value="loading" absolute>
        <v-progress-circular indeterminate size="64"></v-progress-circular>
      </v-overlay>
    </v-card>
  </v-dialog>
</template>

<script>
import AssetSelect from '@/components/utils/AssetSelect.vue'
import ServerImage from '@/components/utils/ServerImage.vue'

export default {
  name: 'EditOption',
  components: {
    AssetSelect,
    ServerImage
  },
  props: {
    option: {
      type: Object,
      required: true
    }
  },
  data() {
    return {
      dialog: false,
      loading: false,
      friendlyName: this.option.friendlyName,
      nameRules: [(v) => !!v || 'Option name is required'],
      rid: this.option.rid,
      ringSelectRules: [(v) => !!v || 'Ring selection is required'],
      file: {
        // eslint-disable-next-line no-useless-escape
        name: this.option.iconPath.replace(/^.*[\\\/]/, ''),
        type: 'image/png',
        isServerImage: true,
        src: this.option.iconPath
      },
      fileRules: [
        (v) => !!v || 'File is required',
        (v) => (v !== null && v.type === 'image/png') || 'File must be a png'
      ],
      filePreview: `${this.option.iconPath}?${new Date().getTime()}`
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
    async editOption() {
      if (this.$refs.editOption.validate()) {
        try {
          this.loading = true
          await this.$store.dispatch('options/edit_option', {
            oid: this.option.oid,
            rid: this.rid,
            strictName: this.friendlyName
              .toLowerCase()
              .split(' ')
              .join('_'),
            friendlyName: this.friendlyName,
            file: this.file.isServerImage ? this.file.src : this.file
          })
          this.loading = false
          this.dialog = false
          this.$store.commit('snackbar/SHOW', {
            message: 'Option Edited',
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
