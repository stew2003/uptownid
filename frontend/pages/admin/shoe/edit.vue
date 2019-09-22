<template>
  <v-stepper v-model="editStep">
    <v-stepper-header>
      <v-stepper-step :complete="editStep > 0" step="0"
        >Select Shoe
      </v-stepper-step>
      <v-divider></v-divider>
      <v-stepper-step complete editable step="1">Edit Shoe</v-stepper-step>
      <v-divider></v-divider>
      <v-stepper-step complete editable step="2">Edit Parts</v-stepper-step>
    </v-stepper-header>
    <v-stepper-items>
      <v-stepper-content step="0">
        <v-card>
          <v-card-text>
            <v-container>
              <v-row>
                <v-col cols="12">
                  <AssetSelect v-model="sid" type="shoe" :rules="selectRules" />
                </v-col>
              </v-row>
              <v-row>
                <v-spacer></v-spacer>
                <v-btn class="success" @click="selectShoe">Edit Shoe</v-btn>
              </v-row>
            </v-container>
          </v-card-text>
        </v-card>
      </v-stepper-content>
      <v-stepper-content step="1">
        <v-card>
          <v-card-text>
            <v-container>
              <v-row>
                <v-col cols="12">
                  <v-text-field
                    v-model="friendlyName"
                    prepend-icon="mdi-shoe-formal"
                    :rules="nameRules"
                    label="Shoe Name"
                  ></v-text-field>
                </v-col>
                <v-col cols="12">
                  <v-switch
                    v-model="isReady"
                    label="Is this shoe ready to sell?"
                  ></v-switch>
                </v-col>
              </v-row>
            </v-container>
          </v-card-text>
          <v-card-actions>
            <v-spacer></v-spacer>
            <v-btn class="success" @click="edit">Edit</v-btn>
          </v-card-actions>
        </v-card>
      </v-stepper-content>
      <v-stepper-content step="2">
        <v-card>
          <v-card-text>
            <v-container grid-list-xs>
              <v-row>
                <v-col cols="12" lg="6">
                  <Parts type="unsaved" />
                </v-col>
                <v-col cols="12" lg="6">
                  <Parts type="saved" />
                </v-col>
              </v-row>
            </v-container>
          </v-card-text>
          <v-card-actions>
            <v-spacer></v-spacer>
            <v-btn class="success" @click="done">Done</v-btn>
          </v-card-actions>
        </v-card>
      </v-stepper-content>
    </v-stepper-items>
  </v-stepper>
</template>

<script>
import AssetSelect from '@/components/utils/AssetSelect.vue'
import Parts from '@/components/parts/Parts.vue'

export default {
  components: {
    AssetSelect,
    Parts
  },
  data() {
    return {
      sid: 0,
      isReady: 0,
      friendlyName: '',
      selectRules: [(v) => !!v || 'Selection is required'],
      nameRules: [(v) => !!v || `Shoe name is required`]
    }
  },
  computed: {
    editStep: {
      get() {
        return this.$store.state.shoes.editStep
      },
      set(val) {
        this.$store.commit('shoes/SET_EDIT_STEP', val)
      }
    },
    curShoe() {
      return this.$store.state.shoes.curShoe
    }
  },
  watch: {
    curShoe(shoe) {
      this.isReady = shoe.isReady
      this.friendlyName = shoe.friendlyName
    }
  },
  async fetch({ store, error }) {
    try {
      await store.dispatch('colors/get_colors')
      await store.dispatch('materials/get_materials')
      await store.dispatch('shoes/get_shoes')
    } catch (err) {
      error({
        message: err.response.data.message,
        statusCode: err.response.status
      })
    }
  },
  methods: {
    selectShoe() {
      this.$store.commit(
        'shoes/SET_CUR_SHOE',
        this.$store.state.shoes.all.find((shoe) => {
          return shoe.sid === this.sid
        })
      )
      this.$store.dispatch('parts/get_parts', this.sid)
      this.$store.commit('shoes/INCREMENT_EDIT_STEP')
    },
    async edit() {
      try {
        await this.$store.dispatch('shoes/edit_shoe', {
          sid: this.curShoe.sid,
          friendlyName: this.friendlyName,
          strictName: this.friendlyName
            .toLowerCase()
            .split(' ')
            .join('_'),
          isReady: +this.isReady // convert to 0/1
        })
      } catch (err) {
        this.$nuxt.error({
          message: err.response.data.message,
          statusCode: err.response.status
        })
      }
    },
    done() {
      this.$store.commit('shoes/RESET_EDIT_STEP')
    }
  }
}
</script>
