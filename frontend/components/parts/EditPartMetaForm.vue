<template>
  <v-list-item>
    <v-list-item-avatar size="72" tile>
      <ServerImage
        v-if="image.isServerImage"
        :src="imgPreview"
        :contain="true"
      />
      <v-img v-else :src="imgPreview"></v-img>
    </v-list-item-avatar>
    <v-spacer></v-spacer>
    <v-list-item-action>
      <v-dialog v-model="dialog" max-width="800px">
        <template v-slot:activator="{ on }">
          <v-btn class="success" v-on="on">Edit Meta</v-btn>
        </template>
        <v-card>
          <v-card-text>
            <v-container>
              <v-form ref="editMeta" lazy-validation>
                <v-row>
                  <v-col cols="12" lg="6">
                    <AssetSelect
                      v-model="cid"
                      type="color"
                      :rules="selectRules"
                      :disabled="true"
                    />
                  </v-col>
                  <v-col cols="12" lg="6">
                    <AssetSelect
                      v-model="mid"
                      type="material"
                      :rules="selectRules"
                      :disabled="true"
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
                      <ServerImage
                        v-if="image.isServerImage"
                        :src="imgPreview"
                      />
                      <v-img v-else :src="imgPreview"></v-img>
                    </vue-draggable-resizable>
                  </div>
                </v-row>
              </v-form>
            </v-container>
          </v-card-text>
          <v-card-actions class="grey lighten-2">
            <v-btn class="error" @click="deletePartMeta">Delete Meta</v-btn>
            <v-spacer></v-spacer>
            <v-btn class="success" @click="editPartMeta">Save Edits</v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>
    </v-list-item-action>
  </v-list-item>
</template>

<script>
import AssetSelect from '@/components/utils/AssetSelect.vue'
import SvgImage from '@/components/utils/SvgImage.vue'
import ServerImage from '@/components/utils/ServerImage.vue'

export default {
  name: 'EditPartMetaForm',
  components: {
    AssetSelect,
    SvgImage,
    ServerImage
  },
  props: {
    meta: {
      type: Object,
      required: true
    }
  },
  data() {
    return {
      dialog: false,
      pmid: this.meta.pmid,
      pid: this.meta.cid,
      cid: this.meta.cid,
      mid: this.meta.mid,
      imgX: this.meta.imgX,
      imgY: this.meta.imgY,
      imgWidth: this.meta.imgWidth,
      image: {
        // eslint-disable-next-line no-useless-escape
        name: this.meta.imgPath.replace(/^.*[\\\/]/, ''),
        type: 'image/png',
        isServerImage: true,
        src: this.meta.imgPath
      },
      price: this.meta.price,
      imgPreview: `${this.meta.imgPath}?${new Date().getTime()}`,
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
    async editPartMeta() {
      if (this.$refs.editMeta.validate()) {
        try {
          await this.$store.dispatch('partMeta/edit_part_meta', {
            pmid: this.pmid,
            imgX: this.imgX,
            imgY: this.imgY,
            imgWidth: this.imgWidth,
            price: this.price,
            image: this.image.isServerImage ? this.image.src : this.image
          })
          this.dialog = false
        } catch (err) {
          this.$nuxt.error({
            message: err.response.data.message,
            statusCode: err.response.status
          })
        }
      }
    },
    async deletePartMeta() {
      try {
        await this.$store.dispatch('partMeta/delete_part_meta', {
          pmid: this.pmid
        })
        this.dialog = false
      } catch (err) {
        this.$nuxt.error({
          message: err.response.data.message,
          statusCode: err.response.status
        })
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
