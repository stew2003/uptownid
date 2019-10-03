<template>
  <v-container fluid>
    <v-row>
      <v-col cols="12">
        <AddAsset
          v-if="step === 0"
          type="shoe"
          @add-asset="$store.commit('shoes/INCREMENT_ADD_STEP')"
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
              <v-btn class="success" @click="next">Next</v-btn>
            </v-card-actions>
          </template>
          <template v-if="step == 2">
            <v-card-text>
              <v-form ref="isReady" lazy-validation>
                <v-switch
                  v-model="isReady"
                  label="Is this shoe ready to sell?"
                  :rules="switchRules"
                ></v-switch>
              </v-form>
            </v-card-text>
            <v-card-actions class="grey lighten-2">
              <v-spacer></v-spacer>
              <v-btn class="success" @click="finish">Done</v-btn>
            </v-card-actions>
          </template>
        </v-card>
      </v-col>
    </v-row>

    <v-snackbar v-model="snackbar" color="error" :top="true">
      {{ snackbarText }}
      <v-btn dark text @click="snackbar = false">
        Close
      </v-btn>
    </v-snackbar>
  </v-container>
</template>

<script>
import AddAsset from '@/components/assets/AddAsset.vue'
import Parts from '@/components/parts/Parts.vue'

export default {
  middleware: ['auth', 'verify'],
  components: {
    AddAsset,
    Parts
  },
  data() {
    return {
      snackbar: false,
      snackbarText: '',
      isReady: false,
      switchRules: [
        (v) =>
          !(v && this.$store.state.parts.unsaved.length > 0) ||
          'The shoe needs to be fully configured before you can sell it'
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
    } catch (err) {
      error({
        message: err.response.data.message,
        statusCode: err.response.status
      })
    }
  },
  methods: {
    next() {
      if (
        this.$store.state.parts.unsaved.length === 0 &&
        this.$store.state.parts.saved.length > 0
      ) {
        this.$store.commit('shoes/INCREMENT_ADD_STEP')
      } else {
        this.snackbarText =
          'You need to finish configuring this shoe before you can finish'
        this.snackbar = true
      }
    },
    async finish() {
      if (this.$refs.isReady.validate()) {
        try {
          await this.$store.dispatch('shoes/edit_shoe', {
            ...this.$store.state.shoes.curShoe,
            isReady: +this.isReady // convert to 0/1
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
