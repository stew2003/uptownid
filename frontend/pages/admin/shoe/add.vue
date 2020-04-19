<template>
  <v-container fluid>
    <v-row>
      <v-col cols="12">
        <AddAsset
          v-if="step === 0"
          @add-asset="$store.commit('shoes/INCREMENT_ADD_STEP')"
          type="shoe"
        />
        <v-card v-if="step >= 1">
          <v-card-title class="grey lighten-2">
            <div>
              {{ shoeName }}
            </div>
          </v-card-title>
          <template v-if="step === 1">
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
            <v-card-actions class="grey lighten-2">
              <v-spacer></v-spacer>
              <v-btn @click="next" class="success">Next</v-btn>
            </v-card-actions>
          </template>
          <template v-if="step === 2">
            <v-card-text>
              <ShadowItem />
            </v-card-text>
            <v-card-actions class="grey lighten-2">
              <v-spacer></v-spacer>
              <v-btn @click="next" class="success">Next</v-btn>
            </v-card-actions>
          </template>
          <template v-if="step === 3">
            <v-card-text>
              <v-form ref="switches" lazy-validation>
                <v-row>
                  <v-switch
                    v-model="isReady"
                    :rules="readyRules"
                    label="Is this shoe ready for designing?"
                  ></v-switch>
                </v-row>
                <v-row>
                  <v-switch
                    v-model="isPurchasable"
                    label="Is this shoe going to be sold?"
                  ></v-switch>
                </v-row>
              </v-form>
            </v-card-text>
            <v-card-actions class="grey lighten-2">
              <v-spacer></v-spacer>
              <v-btn @click="finish" class="success">Done</v-btn>
            </v-card-actions>
          </template>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import AddAsset from '@/components/assets/AddAsset.vue'
import Parts from '@/components/parts/Parts.vue'
import ShadowItem from '@/components/shadows/ShadowItem.vue'

export default {
  middleware: ['auth', 'verify'],
  components: {
    AddAsset,
    Parts,
    ShadowItem
  },
  data() {
    return {
      isReady: false,
      isPurchasable: false,
      readyRules: [
        (v) =>
          !(v && this.$store.state.parts.unsaved.length > 0) ||
          'The shoe needs to be fully configured before you can sell it',
        (v) =>
          !(v && this.$store.state.shadows.shadow) ||
          'The shoe needs a shadow before you can sell it'
      ]
    }
  },
  computed: {
    shoeName() {
      return this.$store.state.shoes.curShoe
        ? this.$store.state.shoes.curShoe.friendlyName
        : 'Shoe'
    },
    step() {
      return this.$store.state.shoes.addStep
    }
  },
  async fetch({ store, error }) {
    try {
      await store.dispatch('options/get_options')
      store.commit('shoes/SET_CUR_SHOE', {})
      store.commit('parts/SET_SAVED_PARTS', [])
      store.commit('parts/SET_UNSAVED_PARTS', [])
    } catch (err) {
      error({
        message: err.response.data.message,
        statusCode: err.response.status
      })
    }
  },
  methods: {
    next() {
      if (this.step === 1) {
        if (
          this.$store.state.parts.unsaved.length === 0 &&
          this.$store.state.parts.saved.length > 0
        ) {
          this.$store.commit('shoes/INCREMENT_ADD_STEP')
        } else {
          this.$store.commit('snackbar/SHOW', {
            message: 'Finish shoe configuration first',
            color: 'warning'
          })
        }
      } else if (this.step === 2) {
        if (this.$store.state.shadows.shadow) {
          this.$store.commit('shoes/INCREMENT_ADD_STEP')
        } else {
          this.$store.commit('snackbar/SHOW', {
            message: 'Add shadow first',
            color: 'warning'
          })
        }
      }
    },
    async finish() {
      if (this.$refs.switches.validate()) {
        try {
          await this.$store.dispatch('shoes/edit_shoe', {
            ...this.$store.state.shoes.curShoe,
            isReady: +this.isReady, // convert to 0/1
            isPurchasable: +this.isPurchasable
          })
          this.$store.commit('shoes/RESET_ADD_STEP')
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
