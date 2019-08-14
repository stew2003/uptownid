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
                      v-model="defaultColor"
                      type="color"
                      :rules="selectRules"
                    />
                  </v-col>
                  <v-col cols="12" lg="6">
                    <AssetSelect
                      v-model="defaultMaterial"
                      type="material"
                      :rules="selectRules"
                    />
                  </v-col>
                </v-row>
                <v-row>
                  <v-col cols="12">
                    <v-text-field
                      v-model="defaultPrice"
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
                      v-model="defaultImg"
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
                    <v-img
                      width="100%"
                      :src="path(this.$store.state.shoes.curShoe.svgPath)"
                    ></v-img>
                    <vue-draggable-resizable
                      v-if="defaultImgPreview"
                      @dragging="onDrag"
                      @resizing="onResize"
                    >
                      <v-img :src="defaultImgPreview"></v-img>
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

export default {
  name: 'UnsavedPartsForm',
  components: {
    AssetSelect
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
      shoeId: this.$store.state.shoes.curShoe.sid,
      partId: this.part.partId,
      friendlyName: this.part.friendlyName,
      defaultColor: 0,
      defaultMaterial: 0,
      defaultImg: null,
      defaultImgPreview: '',
      defaultX: 0,
      defaultY: 0,
      defaultWidth: 0,
      defaultPrice: 0,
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
    defaultImg(fileInfo) {
      if (fileInfo) {
        const reader = new FileReader()
        reader.readAsDataURL(this.defaultImg)
        reader.onload = () => {
          this.defaultImgPreview = reader.result
        }
        reader.onerror = () => {
          this.defaultImgPreview = require('~/assets/error.jpg')
        }
      } else {
        this.defaultImgPreview = ''
      }
    }
  },
  methods: {
    path(path) {
      return `http://localhost:8080/${path.replace('/app/', '')}`
    },
    async submitNewPart() {
      if (this.$refs.newPart.validate()) {
        try {
          await this.$store.dispatch('shoes/add_part', {
            shoeId: this.shoeId,
            partId: this.partId,
            strictName: this.friendlyName
              .toLowerCase()
              .split(' ')
              .join('_'),
            friendlyName: this.friendlyName,
            defaultColor: this.defaultColor,
            defaultMaterial: this.defaultMaterial,
            defaultX: this.defaultX,
            defaultY: this.defaultY,
            defaultWidth: this.defaultWidth,
            defaultPrice: this.defaultPrice,
            defaultImg: this.defaultImg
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
      this.defaultX = x
      this.defaultY = y
      this.defaultWidth = width
    },
    onDrag(x, y) {
      this.defaultX = x
      this.defaultY = y
    }
  }
}
</script>
