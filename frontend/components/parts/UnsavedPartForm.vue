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
          <v-btn class="success" v-on="on">Configure Part</v-btn>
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
                      prepend-icon="mdi-pencil"
                      :rules="nameRules"
                      label="Part Name"
                    ></v-text-field>
                  </v-col>
                </v-row>
                <v-row>
                  <v-col cols="12" lg="6">
                    <AssetSelect
                      v-model="defaultPartMeta.cid"
                      type="color"
                      :rules="selectRules"
                    />
                  </v-col>
                  <v-col cols="12" lg="6">
                    <AssetSelect
                      v-model="defaultPartMeta.mid"
                      type="material"
                      :rules="selectRules"
                    />
                  </v-col>
                </v-row>
                <v-row>
                  <v-col cols="12">
                    <v-text-field
                      v-model="defaultPartMeta.price"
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
                      v-model="defaultPartMeta.image"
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
                      :id="part.htmlId"
                      :src="this.$store.state.shoes.curShoe.svgPath"
                    />
                    <vue-draggable-resizable
                      v-if="imgPreview"
                      :x="defaultPartMeta.imgX"
                      :y="defaultPartMeta.imgY"
                      :w="defaultPartMeta.imgWidth"
                      :h="defaultPartMeta.imgWidth"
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
            <v-btn class="success" @click="submitNewPart">New Part</v-btn>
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
      friendlyName: this.part.friendlyName,
      defaultPartMeta: {
        cid: 0,
        mid: 0,
        imgX: 0,
        imgY: 0,
        imgWidth: 50,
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
      this.defaultPartMeta.imgX = x
      this.defaultPartMeta.imgY = y
      this.defaultPartMeta.imgWidth = width
    },
    onDrag(x, y) {
      this.defaultPartMeta.imgX = x
      this.defaultPartMeta.imgY = y
    }
    // svgClick(event) {
    //   console.log('Yooo')
    //   const allPath = document.getElementsByTagName('path')
    //   for (let i = 0; i < allPath.length; i++) {
    //     allPath[i].style['stroke-width'] = '1px'
    //   }
    //   const path = document.getElementById(event.target.id)
    //   path.style['stroke-width'] = '10px'
    // }
  }
}
</script>
