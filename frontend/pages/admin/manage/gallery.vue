<template>
  <v-container
    style="align-items: start; justify-content: center; width: 95%;"
    fluid
    fill-height
    class="pt-0"
  >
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
  data() {
    return {
      counter: 1,
      gallery: []
    }
  },
  async mounted() {
    document.getElementById('background').classList.add('white')
    this.scroll()
    await this.getGallery()
  },
  methods: {
    scroll() {
      window.onscroll = async () => {
        if (window.innerHeight + window.scrollY >= document.body.offsetHeight) {
          await this.getGallery()
        }
      }
    },
    async getGallery() {
      const gallery = await this.$axios.$get(
        `/admin/gallery?page=${this.counter}`
      )
      this.gallery = gallery
      this.counter++
    },
    deleteEntry(gid) {
      this.gallery = this.gallery.filter((entry) => entry.gid !== gid)
    }
  }
}
</script>

<style></style>
