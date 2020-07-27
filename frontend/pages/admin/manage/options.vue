<template>
  <v-container grid-list-xl fluid>
    <v-row>
      <RingItem v-for="ring in rings" :key="`ring-${ring.rid}`" :ring="ring" />
      <v-col cols="12" sm="6" md="3" xl="2">
        <v-card style="display: flex; height: 100%;">
          <AddRing />
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import RingItem from '@/components/rings/RingItem.vue'
import AddRing from '@/components/rings/dialogs/AddRing.vue'

export default {
  middleware: ['verify', 'auth'],
  components: {
    RingItem,
    AddRing
  },
  computed: {
    rings() {
      return this.$store.state.rings.all
    }
  },
  async fetch() {
    try {
      await this.$store.dispatch('options/get_options')
      await this.$store.dispatch('rings/get_rings')
    } catch (err) {
      this.$nuxt.error({
        message: err.response.data.message,
        statusCode: err.response.status
      })
    }
  }
}
</script>
