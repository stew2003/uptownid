<template>
  <v-container fluid grid-list-xl>
    <v-row>
      <v-col v-if="curState === states.ADD_SHOE" cols="12">
        <AddAsset type="shoe" @addAsset="setState(states.ADD_PART)" />
      </v-col>
      <v-col v-else-if="curState === states.ADD_PART" cols="12">
        <v-card>
          <v-card-title class="grey lighten-2">
            <div>{{ curShoe.friendlyName }}</div>
          </v-card-title>
          <v-card-text>
            <v-container grid-list-xs>
              <v-row>
                <v-col cols="12" lg="6">
                  <Parts type="unsaved" />
                </v-col>
              </v-row>
            </v-container>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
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
  computed: {
    states() {
      return this.$store.state.shoes.states
    },
    curState() {
      return this.$store.state.shoes.curState
    },
    curShoe() {
      return this.$store.state.shoes.curShoe
    }
  },
  async fetch({ store, error }) {
    try {
      await store.dispatch('colors/get_colors')
      await store.dispatch('materials/get_materials')
    } catch (err) {
      console.error(err.response.data)
      error({
        message: err.response.data.message,
        statusCode: err.response.status
      })
    }
  },
  methods: {
    setState(state) {
      this.$store.commit('shoes/SET_STATE', state)
    }
  }
}
</script>
