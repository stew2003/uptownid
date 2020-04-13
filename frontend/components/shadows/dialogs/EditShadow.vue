<template>
  <div>
    <v-dialog v-model="dialog" max-width="800px">
      <template v-slot:activator="{ on }">
        <v-btn v-on="on" text small>
          <v-icon>mdi-pencil</v-icon>
        </v-btn>
      </template>
      <v-card>
        <v-card-title>Edit Shadow</v-card-title>
        <v-divider></v-divider>
        <v-form ref="editShadow" lazy-validation>
          <v-card-text>
            <v-row>
              <v-col cols="12">
                <v-file-input
                  v-model="image"
                  :rules="imgRules"
                  accept="image/png"
                  label="Choose Shadow Image"
                ></v-file-input>
              </v-col>
            </v-row>
            <v-row justify="center">
              <div
                :style="
                  `height: auto; width: ${defaultShoeWidth}px; position: relative; display: flex;`
                "
              >
                <SvgImage :src="this.$store.state.shoes.curShoe.path" />
                <vue-draggable-resizable
                  v-if="imgPreview"
                  :x="x"
                  :y="y"
                  :w="width"
                  :h="width"
                  @dragging="onDrag"
                  @resizing="onResize"
                >
                  <ServerImage v-if="image.isServerImage" :src="imgPreview" />
                  <v-img v-else :src="imgPreview"></v-img>
                </vue-draggable-resizable>
              </div>
            </v-row>
          </v-card-text>
          <v-divider></v-divider>
          <v-card-actions>
            <v-btn @click="dialog = false" color="error" text>Close</v-btn>
            <v-spacer></v-spacer>
            <v-btn @click="editShadow" color="success" text>Save</v-btn>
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
import SvgImage from '@/components/utils/SvgImage.vue'
import ServerImage from '@/components/utils/ServerImage.vue'

export default {
  name: 'NewShadow',
  components: {
    SvgImage,
    ServerImage
  },
  data() {
    const shadow = this.$store.state.shadows.shadow
    return {
      dialog: false,
      loading: false,
      defaultShoeWidth: process.env.DEFAULT_SHOE_WIDTH,
      shid: shadow.shid,
      x: shadow.x,
      y: shadow.y,
      width: shadow.width,
      image: {
        // eslint-disable-next-line no-useless-escape
        name: shadow.path ? shadow.path.replace(/^.*[\\\/]/, '') : 'error',
        type: 'image/png',
        isServerImage: true,
        src: shadow.path
      },
      imgPreview: `${shadow.path}?${new Date().getTime()}`,
      imgRules: [
        (v) => !!v || 'File is required',
        (v) => (v !== null && v.type === 'image/png') || 'File must be a png'
      ]
    }
  },
  watch: {
    image(fileInfo) {
      if (fileInfo && !fileInfo.isServerImage) {
        const reader = new FileReader()
        reader.readAsDataURL(this.image)
        reader.onload = () => {
          this.imgPreview = reader.result
        }
        reader.onerror = () => {
          this.imgPreview = require('~/assets/error.jpg')
        }
      }
    }
  },
  methods: {
    async editShadow() {
      if (this.$refs.editShadow.validate()) {
        try {
          this.loading = true
          await this.$store.dispatch('shadows/edit_shadow', {
            shid: this.shid,
            x: this.x,
            y: this.y,
            width: this.width,
            image: this.image
          })
          this.loading = false
          this.dialog = false
          this.$store.commit('snackbar/SHOW', {
            message: 'Shadow Edited',
            color: 'success'
          })
        } catch (err) {
          this.$nuxt.error({
            message: err.response.data.message,
            statusCode: err.response.status
          })
        }
      }
    },
    onResize(x, y, width) {
      this.x = x
      this.y = y
      this.width = width
    },
    onDrag(x, y) {
      this.x = x
      this.y = y
    }
  }
}
</script>
