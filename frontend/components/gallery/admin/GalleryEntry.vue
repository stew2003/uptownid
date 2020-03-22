<template>
  <v-col cols="10" sm="6">
    <v-card>
      <DeleteEntry
        :entry="entry"
        @delete-entry="$emit('delete-entry', $event)"
      />
      <ServerImage :src="entry.path" />
    </v-card>
  </v-col>
</template>

<script>
import ServerImage from '@/components/utils/ServerImage.vue'
import DeleteEntry from '@/components/gallery/admin/dialogs/DeleteEntry.vue'

export default {
  name: 'GalleryEntry',
  components: {
    DeleteEntry,
    ServerImage
  },
  props: {
    entry: {
      type: Object,
      required: true
    }
  }
}
</script>

<style></style>
