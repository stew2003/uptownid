<template>
  <v-card>
    <v-card-title class="grey lighten-2">
      <div>{{ heading }}</div>
      <v-spacer></v-spacer>
      <v-btn v-if="step === 1" @click="edit" class="success">Edit</v-btn>
    </v-card-title>
    <v-card-text>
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

      <v-container v-if="step === 2" grid-list-xs>
        <v-row>
          <v-col cols="12" lg="6">
            <Parts type="unsaved" />
          </v-col>
          <v-col cols="12" lg="6">
            <Parts type="saved" />
          </v-col>
        </v-row>
      </v-container>

      <v-container v-if="step === 3">
        <ShadowItem />
      </v-container>
    </v-card-text>
    <v-card-actions class="grey lighten-2">
      <v-btn v-if="step > 0" @click="step -= 1" class="error">Back</v-btn>
      <v-spacer></v-spacer>
      <!-- eslint-disable-next-line prettier/prettier -->
      <v-btn v-if="step === 0" @click="selectShoe" class="success">Select Shoe</v-btn>
      <v-btn v-if="step > 0 && step < 3" @click="step++" class="success">
        Next
      </v-btn>
      <v-btn v-if="step === 3" @click="step = 0" class="success">Done</v-btn>
    </v-card-actions>
  </v-card>
</template>

<script>
import AssetSelect from '@/components/utils/AssetSelect.vue'
import Parts from '@/components/parts/Parts.vue'
import ShadowItem from '@/components/shadows/ShadowItem.vue'

export default {
  middleware: ['auth', 'verify'],
  components: {
    AssetSelect,
    Parts,
    ShadowItem
  },
  data() {
    return {
      step: 0,
      sid: 0,
      isReady: 0,
      isPurchasable: 0,
      friendlyName: '',
      price: 0,
      selectRules: [(v) => !!v || 'Selection is required'],
      nameRules: [(v) => !!v || `Shoe name is required`],
      priceRules: [
        (v) => !!v || 'The shoe needs a price',
        (v) => parseInt(v) > 0 || 'The shoe needs a price more than $0'
      ],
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
    }
  },
  async fetch({ store, error }) {
    try {
      await store.dispatch('options/get_options')
      await store.dispatch('shoes/get_shoes')
    } catch (err) {
      error({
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
        await this.$store.dispatch('shadows/get_shadow', this.sid)
        await this.$store.dispatch('parts/get_parts', this.sid)
        this.step = 1
      }
    },
    async edit() {
      if (this.$refs.editShoe.validate()) {
        try {
          await this.$store.dispatch('shoes/edit_shoe', {
            sid: this.curShoe.sid,
            friendlyName: this.friendlyName,
            strictName: this.friendlyName
              .toLowerCase()
              .split(' ')
              .join('_'),
            price: this.price,
            isReady: +this.isReady, // convert to 0/1
            isPurchasable: +this.isPurchasable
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
