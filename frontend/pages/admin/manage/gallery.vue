<template>
  <v-container>
    <v-row justify="center">
      <GalleryEntry
        v-for="entry in gallery"
        :key="`entry-${entry.gid}`"
        :entry="entry"
        @delete-entry="deleteEntry($event)"
      />
    </v-row>
  </v-container>
</template>

<script>
import GalleryEntry from '@/components/gallery/admin/GalleryEntry.vue'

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
  methods: {
    deleteEntry(gid) {
      this.gallery = this.gallery.filter((entry) => entry.gid !== gid)
    }
  }
}
</script>

<style></style>
