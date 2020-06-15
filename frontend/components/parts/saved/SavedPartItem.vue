<template>
  <v-list-item>
    <v-list-item-content>
      {{ part.friendlyName }}
    </v-list-item-content>
    <v-spacer></v-spacer>
    <v-list-item-action>
      <EditPart :part="part" />
    </v-list-item-action>
  </v-list-item>
</template>

<script>
import EditPart from '@/components/parts/saved/dialogs/EditPart.vue'

export default {
  name: 'SavedPartItem',
  components: {
    EditPart
  },
  props: {
    part: {
      type: Object,
      required: true
    }
  }
}
</script>

<style></style>
