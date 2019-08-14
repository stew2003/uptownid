<template>
  <v-card>
    <v-card-title class="grey lighten-2">
      <div>{{ title }} Parts</div>
    </v-card-title>
    <v-card-text>
      <v-list>
        <component
          :is="componentName"
          v-for="(part, i) in parts"
          :key="i + 1"
          :part="part"
        />
      </v-list>
    </v-card-text>
  </v-card>
</template>

<script>
import UnsavedPartForm from '@/components/parts/UnsavedPartForm.vue'
import SavedPartForm from '@/components/parts/SavedPartForm.vue'

export default {
  name: 'Parts',
  components: {
    UnsavedPartForm,
    SavedPartForm
  },
  props: {
    type: {
      required: true,
      validator(val) {
        return ['saved', 'unsaved'].includes(val)
      }
    }
  },
  computed: {
    parts() {
      return this.$store.state.shoes.curShoe[`${this.type}Parts`]
    },
    title() {
      return this.type.charAt(0).toUpperCase() + this.type.slice(1)
    },
    componentName() {
      return `${this.title}PartForm`
    }
  }
}
</script>
