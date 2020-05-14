<template>
  <div>
    <v-dialog v-model="dialog" max-width="800px">
      <template v-slot:activator="{ on }">
        <v-btn v-on="on" text small>
          Add a watermark
          <v-icon>mdi-plus</v-icon>
        </v-btn>
      </template>
      <v-card>
        <v-card-title>New Watermark</v-card-title>
        <v-divider></v-divider>
        <v-form ref="newWatermark" lazy-validation>
          <v-card-text>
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
                  <v-img :src="imgPreview"></v-img>
                </vue-draggable-resizable>
              </div>
            </v-row>
          </v-card-text>
          <v-divider></v-divider>
          <v-card-actions>
            <v-btn @click="dialog = false" color="error" text>Close</v-btn>
            <v-spacer></v-spacer>
            <v-btn @click="newWatermark" color="success" text>Save</v-btn>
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

export default {
  name: 'NewWatermark',
  components: {
    SvgImage
  },
  data() {
    return {
      dialog: false,
      loading: false,
      defaultShoeWidth: process.env.DEFAULT_SHOE_WIDTH,
      x: 0,
      y: 0,
      width: 100,
      image: null,
      imgPreview: '',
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
    async newWatermark() {
      if (this.$refs.newWatermark.validate()) {
        try {
          this.loading = true
          await this.$store.dispatch('watermarks/add_watermark', {
            sid: this.$store.state.shoes.curShoe.sid,
            x: this.x,
            y: this.y,
            width: this.width,
            image: this.image
          })
          this.loading = false
          this.dialog = false
          this.$store.commit('snackbar/SHOW', {
            message: 'Watermark Saved',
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
