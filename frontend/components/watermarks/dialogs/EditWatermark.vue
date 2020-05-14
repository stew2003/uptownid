<template>
  <v-dialog v-model="dialog" max-width="800px">
    <template v-slot:activator="{ on }">
      <v-btn v-on="on" text small>
        <v-icon>mdi-pencil</v-icon>
      </v-btn>
    </template>
    <v-card>
      <v-card-title>Edit Watermark</v-card-title>
      <v-divider></v-divider>
      <v-form ref="editWatermark" lazy-validation>
        <v-card-text color="grey">
          <v-row>
            <v-col cols="12">
              <v-file-input
                v-model="image"
                :rules="imgRules"
                accept="image/png"
                label="Choose Watermark Image"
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
          <v-btn @click="editWatermark" color="success" text>Save</v-btn>
        </v-card-actions>
      </v-form>

      <v-overlay :value="loading" absolute>
        <v-progress-circular indeterminate size="64"></v-progress-circular>
      </v-overlay>
    </v-card>
  </v-dialog>
</template>

<script>
import SvgImage from '@/components/utils/SvgImage.vue'
import ServerImage from '@/components/utils/ServerImage.vue'

export default {
  name: 'NewWatermark',
  components: {
    SvgImage,
    ServerImage
  },
  data() {
    const watermark = this.$store.state.watermarks.watermark
    return {
      dialog: false,
      loading: false,
      defaultShoeWidth: process.env.DEFAULT_SHOE_WIDTH,
      shid: watermark.shid,
      x: watermark.x,
      y: watermark.y,
      width: watermark.width,
      image: {
        name: watermark.path
          ? // eslint-disable-next-line no-useless-escape
            watermark.path.replace(/^.*[\\\/]/, '')
          : 'error',
        type: 'image/png',
        isServerImage: true,
        src: watermark.path
      },
      imgPreview: `${watermark.path}?${new Date().getTime()}`,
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
    async editWatermark() {
      if (this.$refs.editWatermark.validate()) {
        try {
          this.loading = true
          await this.$store.dispatch('watermarks/edit_watermark', {
            wmid: this.wmid,
            x: this.x,
            y: this.y,
            width: this.width,
            image: this.image
          })
          this.loading = false
          this.dialog = false
          this.$store.commit('snackbar/SHOW', {
            message: 'Watermark Edited',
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
