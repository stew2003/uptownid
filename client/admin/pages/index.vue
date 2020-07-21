<template>
  <!-- page container -->
  <div>
    <v-row>
      <ring-item
        v-for="ring in rings"
        :key="`ring-${ring.rid}`"
        v-bind="ring"
      />
      <!-- <add-ring /> -->
    </v-row>
  </div>
</template>

<script>
import { mapState } from 'vuex'

export default {
  middleware: ['auth'],
  // fetch the rings and the options before rendering the page
  async fetch() {
    const getRings = this.$store.dispatch('rings/get')
    const getOptions = this.$store.dispatch('options/get')
    await Promise.all([getRings, getOptions])
  },
  // get the rings from the store
  computed: mapState({ rings: (state) => state.rings.all }),
}
</script>
