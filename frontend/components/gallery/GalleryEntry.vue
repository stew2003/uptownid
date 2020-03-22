<template>
  <v-col cols="10" sm="6">
    <v-card> <ServerImage :src="entry.path" /> </v-card>
  </v-col>
</template>

<script>
import ServerImage from '@/components/utils/ServerImage.vue'

export default {
  name: 'GalleryEntry',
  components: {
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
