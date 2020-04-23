<template>
  <v-container
    style="align-items: start; width: 95%; justify-content: center;"
    fluid
    fill-height
  >
    <v-row justify="start">
      <GalleryEntry
        v-for="entry in gallery"
        :key="`entry-${entry.gid}`"
        :entry="entry"
      />
    </v-row>
  </v-container>
</template>

<script>
import GalleryEntry from '@/components/gallery/GalleryEntry.vue'

export default {
  layout: 'user',
  components: {
    GalleryEntry
  },
  async asyncData({ app, error }) {
    try {
      const gallery = await app.$axios.$get('/gallery')
      return { gallery }
    } catch (err) {
      error({
        message: err.response.data.message,
        statusCode: err.response.status
      })
    }
  },
  mounted() {
    document.getElementById('background').classList.add('white')
  }
}
</script>
