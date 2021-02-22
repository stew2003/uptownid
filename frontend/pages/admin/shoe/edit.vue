<template>
  <v-row justify="center">
    <v-col cols="11">
      <v-card raised>
        <v-card-title>
          {{ heading }}
          <v-spacer></v-spacer>
          <v-btn v-if="step === 1" @click="edit" color="success" text
            >Save</v-btn
          >
        </v-card-title>
        <v-divider></v-divider>
        <v-card-text class="py-0">
          <v-container v-if="step === 0">
            <v-form ref="selectShoe" lazy-validation>
              <v-row>
                <v-col cols="12">
                  <AssetSelect v-model="sid" :rules="selectRules" type="shoe" />
                </v-col>
              </v-row>
            </v-form>
          </v-container>

          <v-container v-if="step === 1">
            <v-form ref="editShoe" lazy-validation>
              <v-row>
                <v-col cols="12">
                  <v-text-field
                    v-model="friendlyName"
                    :rules="nameRules"
                    prepend-icon="mdi-shoe-formal"
                    label="Shoe Name"
                  ></v-text-field>
                </v-col>
              </v-row>
              <v-row>
                <v-col cols="12">
                  <v-text-field
                    v-model="price"
                    :rules="priceRules"
                    label="Shoe Price"
                    prepend-icon="mdi-currency-usd"
                    type="number"
                  ></v-text-field>
                </v-col>
              </v-row>
              <v-row>
                <v-col cols="12">
                  <v-text-field
                    v-model="stock"
                    :rules="stockRules"
                    label="Stock"
                    prepend-icon="mdi-pound"
                    type="number"
                  ></v-text-field>
                </v-col>
              </v-row>
              <v-row justify="start">
                <v-col cols="3">
                  <v-switch
                    v-model="isReady"
                    :rules="readyRules"
                    label="Is this shoe ready for designing?"
                  ></v-switch>
                </v-col>
                <v-col cols="3">
                  <v-switch
                    v-model="isPurchasable"
                    label="Is this shoe going to be sold?"
                  ></v-switch>
                </v-col>
              </v-row>
            </v-form>
          </v-container>

          <v-container v-if="step === 2">
            <Parts />
          </v-container>

          <v-container v-if="step === 3">
            <PreviewItem />
          </v-container>

          <v-container v-if="step === 4">
            <v-row>
              <v-col cols="12">
                <ShadowItem />
              </v-col>
            </v-row>
            <v-divider></v-divider>
            <v-row>
              <v-col cols="12">
                <WatermarkItem />
              </v-col>
            </v-row>
          </v-container>
        </v-card-text>
        <v-divider></v-divider>
        <v-card-actions>
          <v-btn v-if="step > 0" @click="step -= 1" text large color="grey">
            <v-icon>mdi-chevron-left</v-icon>
          </v-btn>
          <v-spacer></v-spacer>
          <v-btn v-if="step === 0" @click="selectShoe" color="success" text>
            Select
          </v-btn>
          <v-btn
            v-if="step > 0 && step < 3"
            @click="step++"
            text
            large
            color="grey"
          >
            <v-icon>mdi-chevron-right</v-icon>
          </v-btn>
          <v-btn v-if="step === 3" @click="step = 0" color="success" text>
            Done
          </v-btn>
        </v-card-actions>

        <v-overlay :value="loading" absolute>
          <v-progress-circular indeterminate size="64"></v-progress-circular>
        </v-overlay>
      </v-card>
    </v-col>
  </v-row>
</template>

<script>
import AssetSelect from '@/components/utils/AssetSelect.vue'
import Parts from '@/components/parts/Parts.vue'
import ShadowItem from '@/components/shadows/ShadowItem.vue'
import WatermarkItem from '@/components/watermarks/WatermarkItem.vue'
import PreviewItem from '@/components/shoes/preview/PreviewItem.vue'

export default {
  middleware: ['auth', 'verify'],
  components: {
    AssetSelect,
    Parts,
    ShadowItem,
    WatermarkItem,
    PreviewItem
  },
  data() {
    return {
      loading: false,
      step: 0,
      sid: 0,
      isReady: 0,
      isPurchasable: 0,
      friendlyName: '',
      price: 0,
      stock: 0,
      selectRules: [(v) => !!v || 'Selection is required'],
      nameRules: [(v) => !!v || 'Shoe name is required'],
      priceRules: [
        (v) => !!v || 'The shoe needs a price',
        (v) => parseInt(v) > 0 || 'The shoe needs a price more than $0'
      ],
      stockRules: [(v) => !!v || 'The shoe needs a stock'],
      readyRules: [
        (v) =>
          !(v && this.$store.state.parts.unsaved.length > 0) ||
          'The shoe needs to be fully configured before you can sell it'
      ]
    }
  },
  computed: {
    curShoe() {
      return this.$store.state.shoes.curShoe
    },
    heading() {
      switch (this.step) {
        case 0:
          return 'Select Shoe'
        case 1:
          return 'Edit Shoe'
        case 2:
          return 'Edit Parts'
        default:
          return ''
      }
    }
  },
  watch: {
    curShoe(shoe) {
      this.isReady = shoe.isReady
      this.isPurchasable = shoe.isPurchasable
      this.friendlyName = shoe.friendlyName
      this.price = shoe.price
      this.stock = shoe.stock
    }
  },
  async fetch() {
    try {
      await this.$store.dispatch('options/get_options')
      await this.$store.dispatch('shoes/get_shoes')
    } catch (err) {
      this.$nuxt.error({
        message: err.response.data.message,
        statusCode: err.response.status
      })
    }
  },
  methods: {
    async selectShoe() {
      if (this.$refs.selectShoe.validate()) {
        this.$store.commit(
          'shoes/SET_CUR_SHOE',
          this.$store.state.shoes.all.find((shoe) => {
            return shoe.sid === this.sid
          })
        )
        this.loading = true
        await this.$store.dispatch('shadows/get_shadow', this.sid)
        await this.$store.dispatch('watermarks/get_watermark', this.sid)
        await this.$store.dispatch('parts/get_parts', this.sid)
        this.loading = false
        this.step = 1
      }
    },
    async edit() {
      if (this.$refs.editShoe.validate()) {
        try {
          this.loading = true
          await this.$store.dispatch('shoes/edit_shoe', {
            sid: this.curShoe.sid,
            friendlyName: this.friendlyName,
            strictName: this.friendlyName
              .toLowerCase()
              .split(' ')
              .join('_'),
            price: this.price,
            stock: this.stock,
            isReady: +this.isReady, // convert to 0/1
            isPurchasable: +this.isPurchasable
          })
          this.loading = false
          this.$store.commit('snackbar/SHOW', {
            message: 'Shoe edits saved',
            color: 'success'
          })
        } catch (err) {
          this.$nuxt.error({
            message: err.response.data.message,
            statusCode: err.response.status
          })
        }
      }
    }
  }
}
</script>
