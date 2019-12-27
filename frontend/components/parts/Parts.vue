<template>
  <v-card>
    <v-card-title class="grey lighten-2">
      <div>{{ title }} Parts</div>
    </v-card-title>
    <v-card-text>
      <v-list>
        <!-- eslint-disable-next-line vue/require-component-is -->
        <component
          :is="componentName"
          v-for="part in parts"
          :key="part[key]"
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
    // eslint-disable-next-line vue/no-unused-components
    UnsavedPartForm,
    // eslint-disable-next-line vue/no-unused-components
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
      return this.$store.state.parts[`${this.type}`]
    },
    title() {
      return this.type.charAt(0).toUpperCase() + this.type.slice(1)
    },
    componentName() {
      return `${this.title}PartForm`
    },
    key() {
      return 'pid'
    }
  }
}
</script>
