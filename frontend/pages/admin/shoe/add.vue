<template>
  <v-container fluid>
    <v-row>
      <v-col cols="12">
        <AddAsset
          v-if="step === 0"
          @add-asset="$store.commit('shoes/INCREMENT_ADD_STEP')"
          type="shoe"
        />
        <v-card v-if="step >= 1" raised>
          <v-card-title>
            {{ shoeName }}
          </v-card-title>
          <v-divider></v-divider>
          <template v-if="step === 1">
            <v-card-text class="py-0">
              <v-container>
                <Parts />
              </v-container>
            </v-card-text>
            <v-divider></v-divider>
            <v-card-actions>
              <v-spacer></v-spacer>
              <v-btn @click="next" text large color="grey">
                <v-icon>mdi-chevron-right</v-icon>
              </v-btn>
            </v-card-actions>
          </template>
          <template v-if="step === 2">
            <v-card-text>
              <PreviewItem />
            </v-card-text>
            <v-divider></v-divider>
            <v-card-actions>
              <v-spacer></v-spacer>
              <v-btn @click="next" text large color="grey">
                <v-icon>mdi-chevron-right</v-icon>
              </v-btn>
            </v-card-actions>
          </template>
          <template v-if="step === 3">
            <v-card-text>
              <ShadowItem />
              <v-divider></v-divider>
              <WatermarkItem />
            </v-card-text>
            <v-divider></v-divider>
            <v-card-actions>
              <v-spacer></v-spacer>
              <v-btn @click="next" text large color="grey">
                <v-icon>mdi-chevron-right</v-icon>
              </v-btn>
            </v-card-actions>
          </template>
          <template v-if="step === 4">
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
            <v-divider></v-divider>
            <v-card-actions>
              <v-spacer></v-spacer>
              <v-btn @click="finish" text large color="#cac6c7">
                <v-icon>mdi-check</v-icon>
              </v-btn>
            </v-card-actions>
          </template>

          <v-overlay :value="loading" absolute>
            <v-progress-circular indeterminate size="64"></v-progress-circular>
          </v-overlay>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import AddAsset from '@/components/assets/AddAsset.vue'
import PreviewItem from '@/components/shoes/preview/PreviewItem.vue'
import ShadowItem from '@/components/shadows/ShadowItem.vue'
import WatermarkItem from '@/components/watermarks/WatermarkItem.vue'
import Parts from '@/components/parts/Parts.vue'

export default {
  middleware: ['auth', 'verify'],
  components: {
    AddAsset,
    PreviewItem,
    ShadowItem,
    WatermarkItem,
    Parts
  },
  data() {
    return {
      loading: false,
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
  async fetch() {
    try {
      await this.$store.dispatch('options/get_options')
      this.$store.commit('shoes/SET_CUR_SHOE', {})
      this.$store.commit('parts/SET_SAVED_PARTS', [])
      this.$store.commit('parts/SET_UNSAVED_PARTS', [])
      this.$store.commit('shadows/SET_SHADOW', null)
    } catch (err) {
      this.$nuxt.error({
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
        if (this.$store.state.shoes.curShoe.preview) {
          this.$store.commit('shoes/INCREMENT_ADD_STEP')
        } else {
          this.$store.commit('snackbar/SHOW', {
            message: 'Add preview first',
            color: 'warning'
          })
        }
      } else if (this.step === 3) {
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
          this.loading = true
          await this.$store.dispatch('shoes/edit_shoe', {
            ...this.$store.state.shoes.curShoe,
            isReady: +this.isReady, // convert to 0/1
            isPurchasable: +this.isPurchasable
          })
          this.loading = false
          this.$store.commit('snackbar/SHOW', {
            message: 'Edits Saved',
            color: 'success'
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
