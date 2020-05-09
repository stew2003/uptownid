<template>
  <v-dialog v-model="dialog" max-width="800px">
    <template v-slot:activator="{ on }">
      <v-btn v-on="on" text fab small>
        <v-icon>mdi-plus</v-icon>
      </v-btn>
    </template>
    <v-card>
      <v-card-title>New Part </v-card-title>
      <v-divider></v-divider>
      <v-form ref="newPart" lazy-validation>
        <v-card-text>
          <v-row>
            <v-col cols="12">
              <v-text-field
                v-model="friendlyName"
                :rules="nameRules"
                prepend-icon="mdi-pencil"
                label="Part Name"
              ></v-text-field>
            </v-col>
          </v-row>
          <v-row>
            <v-col cols="12">
              <AssetSelect
                v-model="defaultPartMeta.oid"
                :rules="selectRules"
                type="option"
              />
            </v-col>
          </v-row>
          <v-row>
            <v-col cols="12">
              <v-text-field
                v-model="defaultPartMeta.price"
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
                v-model="defaultPartMeta.image"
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
                :id="part.htmlId"
                :src="this.$store.state.shoes.curShoe.path"
              />
              <vue-draggable-resizable
                v-if="imgPreview"
                :x="defaultPartMeta.x"
                :y="defaultPartMeta.y"
                :w="defaultPartMeta.width"
                :h="defaultPartMeta.width"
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
          <v-btn @click="savePart" color="success" text>Save</v-btn>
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
import SvgImage from '@/components/utils/SvgImage.vue'

export default {
  name: 'SavePart',
  components: {
    AssetSelect,
    SvgImage
  },
  props: {
    part: {
      type: Object,
      required: true
    }
  },
  data() {
    return {
      dialog: false,
      loading: false,
      defaultShoeWidth: process.env.DEFAULT_SHOE_WIDTH,
      friendlyName: this.part.friendlyName,
      defaultPartMeta: {
        oid: 0,
        x: 0,
        y: 0,
        width: 50,
        price: 0,
        image: null
      },
      imgPreview: '',
      nameRules: [(v) => !!v || `Part name is required`],
      imgRules: [
        (v) => !!v || 'File is required',
        (v) => (v !== null && v.type === 'image/png') || 'File must be a png'
      ],
      priceRules: [
        (v) => !!v || 'The part needs a price',
        (v) => parseInt(v) >= 0 || 'The part needs a price'
      ],
      selectRules: [(v) => !!v || 'Selection is required']
    }
  },
  watch: {
    'defaultPartMeta.image'(fileInfo) {
      if (fileInfo) {
        const reader = new FileReader()
        reader.readAsDataURL(this.defaultPartMeta.image)
        reader.onload = () => {
          this.imgPreview = reader.result
        }
        reader.onerror = () => {
          this.imgPreview = require('~/assets/error.jpg')
        }
      } else {
        this.imgPreview = ''
      }
    }
  },
  methods: {
    async savePart() {
      if (this.$refs.newPart.validate()) {
        try {
          this.loading = true
          await this.$store.dispatch('parts/add_part', {
            pid: this.part.pid,
            strictName: this.friendlyName
              .toLowerCase()
              .split(' ')
              .join('_'),
            friendlyName: this.friendlyName,
            ...this.defaultPartMeta
          })
          this.loading = false
          this.dialog = false
          this.$store.commit('snackbar/SHOW', {
            message: 'Part Saved',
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
      this.defaultPartMeta.x = x
      this.defaultPartMeta.y = y
      this.defaultPartMeta.width = width
    },
    onDrag(x, y) {
      this.defaultPartMeta.x = x
      this.defaultPartMeta.y = y
    }
  }
}
</script>

<style></style>
