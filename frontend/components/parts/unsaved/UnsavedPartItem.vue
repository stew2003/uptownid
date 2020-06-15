<template>
  <v-list-item>
    <v-list-item-title>
      {{ part.friendlyName }}
    </v-list-item-title>
    <v-list-item-action>
      <SavePart :part="part" />
    </v-list-item-action>
  </v-list-item>
</template>

<script>
import SavePart from '@/components/parts/unsaved/dialogs/SavePart.vue'

export default {
  name: 'UnsavedPartItem',
  components: {
    SavePart
  },
  props: {
    part: {
      type: Object,
      required: true
    }
  }
}
</script>
