<template>
  <v-card>
    <v-card-title class="grey lighten-2">
      <div>Remove {{ title }}</div>
    </v-card-title>
    <v-form ref="removeForm" lazy-validation>
      <v-card-text>
        <AssetSelect v-model="removeId" :type="type" :rules="removeRules" />
      </v-card-text>
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn class="error" @click="submitRemove">Remove {{ title }}</v-btn>
      </v-card-actions>
    </v-form>
  </v-card>
</template>

<script>
import AssetSelect from '@/components/utils/AssetSelect.vue'

export default {
  name: 'RemoveAsset',
  components: {
    AssetSelect
  },
  props: {
    type: {
      required: true,
      validator(val) {
        return ['option', 'shoe', 'ring'].includes(val)
      }
    }
  },
  data() {
    return {
      removeId: null,
      removeRules: [(v) => !!v || `${this.title} selection is required`]
    }
  },
  computed: {
    assets() {
      switch (this.type) {
        case 'option':
          return this.$store.state.options.all
        case 'shoe':
          return this.$store.state.shoes.all
        case 'ring':
          return this.$store.state.rings.all
        default:
          return []
      }
    },
    title() {
      return this.type.charAt(0).toUpperCase() + this.type.slice(1)
    }
  },
  methods: {
    async submitRemove() {
      if (this.$refs.removeForm.validate()) {
        try {
          switch (this.type) {
            case 'option':
              await this.$store.dispatch('options/remove_option', this.removeId)
              break
            case 'shoe':
              await this.$store.dispatch('shoes/remove_shoe', this.removeId)
              break
            case 'ring':
              await this.$store.dispatch('rings/remove_ring', this.removeId)
              break
            default:
              break
          }
          this.$refs.removeForm.reset()
          this.removeId = null
        } catch (err) {
          this.$nuxt.error({
            message: err.response.data,
            statusCode: err.response.status
          })
        }
      }
    }
  }
}
</script>

<style></style>
