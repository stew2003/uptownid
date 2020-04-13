<template>
  <v-list-item>
    <v-list-item-content>
      <v-list-item-title>
        {{ friendlyName }}
      </v-list-item-title>
    </v-list-item-content>
    <v-list-item-action>
      <v-dialog v-model="dialog" max-width="800px">
        <template v-slot:activator="{ on }">
          <v-btn v-on="on" class="success">Configure Part</v-btn>
        </template>
        <v-card>
          <v-card-title class="grey lighten-2">
            <div>New Part</div>
          </v-card-title>
          <v-card-text>
            <v-container>
              <v-form ref="newPart" lazy-validation>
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
              </v-form>
            </v-container>
          </v-card-text>
          <v-card-actions class="grey lighten-2">
            <v-spacer></v-spacer>
            <v-btn @click="submitNewPart" class="success">New Part</v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>
    </v-list-item-action>
  </v-list-item>
</template>

<script>
import AssetSelect from '@/components/utils/AssetSelect.vue'
import SvgImage from '@/components/utils/SvgImage.vue'

export default {
  name: 'UnsavedPartsForm',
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
        (v) => parseInt(v) > 0 || 'The part needs a price more that $0'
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
    async submitNewPart() {
      if (this.$refs.newPart.validate()) {
        try {
          await this.$store.dispatch('parts/add_part', {
            pid: this.part.pid,
            strictName: this.friendlyName
              .toLowerCase()
              .split(' ')
              .join('_'),
            friendlyName: this.friendlyName,
            ...this.defaultPartMeta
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
