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
        return ['material', 'color', 'shoe'].includes(val)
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
      if (this.type === 'color') {
        return this.$store.state.colors.all
      } else {
        return this.$store.state.materials.all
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
          if (this.type === 'color') {
            await this.$store.dispatch('colors/remove_color', {
              cid: this.removeId
            })
          } else if (this.type === 'material') {
            await this.$store.dispatch('materials/remove_material', {
              mid: this.removeId
            })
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
