<template>
  <v-container
    style="align-items: start; justify-content: center; width: 95%;"
    fluid
    fill-height
    class="pt-0"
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
