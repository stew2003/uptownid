<template>
  <v-col cols="6" sm="4">
    <v-card>
      <ServerImage
        :src="entry.path"
        :placeholder="placeholder"
        @loaded="loaded = true"
      />
      <div
        v-if="loaded"
        style="position: absolute; bottom: 0; left: 0; padding-left: 10px; padding-bottom: 7px; font-size: 1vw;"
      >
        <span v-if="entry.name">"{{ entry.name }}"</span>
        <br />
        <span>By {{ entry.user ? entry.user : 'Anonymous' }}</span>
      </div>
    </v-card>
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
  },
  data() {
    return {
      loaded: false,
      placeholder: `https://${process.env.BUCKET}.${process.env.CDN}/static/galleryPlaceholder.png`
    }
  }
}
</script>

<style></style>
