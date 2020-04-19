<template>
  <div>
    <v-dialog v-model="dialog" max-width="800px">
      <template v-slot:activator="{ on }">
        <v-btn v-on="on" text fab small>
          <v-icon>mdi-plus</v-icon>
        </v-btn>
      </template>
      <v-card>
        <v-card-title>New Meta</v-card-title>
        <v-divider></v-divider>
        <v-form ref="newMeta" lazy-validation>
          <v-card-text>
            <v-row>
              <v-col cols="12">
                <AssetSelect v-model="oid" :rules="selectRules" type="option" />
              </v-col>
            </v-row>
            <v-row>
              <v-col cols="12">
                <v-text-field
                  v-model="price"
                  :rules="priceRules"
                  prepend-icon="mdi-currency-usd"
                  label="Baseline Price"
                  type="number"
                ></v-text-field>
              </v-col>
            </v-row>
            <v-row>
              <v-col cols="12">
                <v-file-input
                  v-model="image"
                  :rules="imgRules"
                  accept="image/png"
                  label="Choose Part Image"
                ></v-file-input>
              </v-col>
            </v-row>
            <v-row justify="center">
              <div
                :style="
                  `height: auto; width: ${defaultShoeWidth}px; position: relative; display: flex;`
                "
              >
                <SvgImage
                  :id="id"
                  :src="this.$store.state.shoes.curShoe.path"
                />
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
            <v-btn @click="newMeta" color="success" text>Save</v-btn>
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
import SvgImage from '@/components/utils/SvgImage.vue'

export default {
  name: 'NewPartMeta',
  components: {
    AssetSelect,
    SvgImage
  },
  data() {
    const defaults = this.$store.state.partMeta.defaultPartMeta
      ? {
          x: this.$store.state.partMeta.defaultPartMeta.x,
          y: this.$store.state.partMeta.defaultPartMeta.y,
          width: this.$store.state.partMeta.defaultPartMeta.width,
          price: this.$store.state.partMeta.defaultPartMeta.price
        }
      : { x: 0, y: 0, width: 50, price: 0 }
    return {
      dialog: false,
      loading: false,
      defaultShoeWidth: process.env.DEFAULT_SHOE_WIDTH,
      pid: this.$store.state.parts.curPart.pid,
      oid: 0,
      ...defaults,
      image: null,
      imgPreview: '',
      selectRules: [(v) => !!v || 'Selection is required'],
      imgRules: [
        (v) => !!v || 'File is required',
        (v) => (v !== null && v.type === 'image/png') || 'File must be a png'
      ],
      priceRules: [
        (v) => !!v || 'The part needs a price',
        (v) => parseInt(v) >= 0 || 'The part needs a price more that $0'
      ]
    }
  },
  computed: {
    id() {
      return this.$store.state.parts.curPart
        ? this.$store.state.parts.curPart.htmlId
        : null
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
    async newMeta() {
      if (this.$refs.newMeta.validate()) {
        try {
          this.loading = true
          await this.$store.dispatch('partMeta/add_part_meta', {
            pid: this.pid,
            oid: this.oid,
            x: this.x,
            y: this.y,
            width: this.width,
            price: this.price,
            image: this.image
          })
          this.loading = false
          this.dialog = false
          this.$store.commit('snackbar/SHOW', {
            message: 'Meta Saved',
            color: 'success'
          })
          this.$emit('reset')
        } catch (err) {
          this.$nuxt.error({
            message: err.response.data.message,
            statusCode: err.response.statuså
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
