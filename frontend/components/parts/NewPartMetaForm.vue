<template>
  <v-dialog v-model="dialog" max-width="800px">
    <template v-slot:activator="{ on }">
      <v-btn v-on="on">
        <v-icon>mdi-plus</v-icon>
      </v-btn>
    </template>
    <v-card>
      <v-card-text>
        <v-container>
          <v-form ref="newMeta" lazy-validation>
            <v-row>
              <v-col cols="12" lg="6">
                <AssetSelect v-model="cid" type="color" :rules="selectRules" />
              </v-col>
              <v-col cols="12" lg="6">
                <AssetSelect
                  v-model="mid"
                  type="material"
                  :rules="selectRules"
                />
              </v-col>
            </v-row>
            <v-row>
              <v-col cols="12">
                <v-text-field
                  v-model="price"
                  prepend-icon="mdi-currency-usd"
                  label="Baseline Price"
                  :rules="priceRules"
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
                style="height:auto; width:600px; position:relative; display:flex;"
              >
                <SvgImage
                  :id="id"
                  :src="this.$store.state.shoes.curShoe.svgPath"
                />
                <vue-draggable-resizable
                  v-if="imgPreview"
                  :x="imgX"
                  :y="imgY"
                  :w="imgWidth"
                  :h="imgWidth"
                  @dragging="onDrag"
                  @resizing="onResize"
                >
                  <v-img :src="imgPreview"></v-img>
                </vue-draggable-resizable>
              </div>
            </v-row>
          </v-form>
        </v-container>
      </v-card-text>
      <v-card-actions class="grey lighten-2">
        <v-spacer></v-spacer>
        <v-btn class="success" @click="newPartMeta">New Meta</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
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
    return {
      dialog: false,
      pid: this.$store.state.parts.curPart.pid,
      cid: 0,
      mid: 0,
      imgX: this.$store.state.partMeta.defaultPartMeta.imgX,
      imgY: this.$store.state.partMeta.defaultPartMeta.imgY,
      imgWidth: this.$store.state.partMeta.defaultPartMeta.imgWidth,
      image: null,
      price: this.$store.state.partMeta.defaultPartMeta.price,
      imgPreview: '',
      selectRules: [(v) => !!v || 'Selection is required'],
      imgRules: [
        (v) => !!v || 'File is required',
        (v) => (v !== null && v.type === 'image/png') || 'File must be a png'
      ],
      priceRules: [
        (v) => !!v || 'The part needs a price',
        (v) => parseInt(v) > 0 || 'The part needs a price more that $0'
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
    async newPartMeta() {
      if (this.$refs.newMeta.validate()) {
        try {
          await this.$store.dispatch('partMeta/add_part_meta', {
            pid: this.pid,
            cid: this.cid,
            mid: this.mid,
            imgX: this.imgX,
            imgY: this.imgY,
            imgWidth: this.imgWidth,
            price: this.price,
            image: this.image
          })
          this.$emit('reset')
        } catch (err) {
          this.$nuxt.error({
            message: err.response.data.message,
            statusCode: err.response.status
          })
        }
      }
    },
    onResize(x, y, width) {
      this.imgX = x
      this.imgY = y
      this.imgWidth = width
    },
    onDrag(x, y) {
      this.imgX = x
      this.imgY = y
    }
  }
}
</script>
