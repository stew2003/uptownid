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
      const gallery = await this.$axios.$get(`/gallery?page=${this.counter}`)
      this.gallery = gallery
      this.counter++
    }
  }
}
</script>
