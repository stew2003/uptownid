<template>
  <v-col cols="6" sm="4" class="padding">
    <v-card tile>
      <DeleteEntry
        :entry="entry"
        @delete-entry="$emit('delete-entry', $event)"
      />
      <ServerImage
        :src="entry.path"
        :placeholder="placeholder"
        @loaded="loaded = true"
      />
      <div v-if="loaded" class="tags">
        <span v-if="entry.name">"{{ entry.name }}"</span>
        <br />
        <span>By {{ entry.user ? entry.user : 'Anonymous' }}</span>
        <br />
        <span>{{ entry.email }}</span>
      </div>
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
  },
  data() {
    return {
      loaded: false,
      placeholder: `https://${process.env.BUCKET}.${process.env.CDN}/static/galleryPlaceholder.png`
    }
  }
}
</script>

<style scoped>
.padding {
  padding: 0px;
  padding-bottom: 2px;
  padding-left: 1px;
  padding-right: 1px;
}

.tags {
  position: absolute;
  bottom: 0;
  left: 0;
  padding-left: 10px;
  padding-bottom: 7px;
  font-size: 2.5vw;
  color: #cac6c7;
}

@media screen and (min-width: 600px) {
  .tags {
    font-size: 2vw;
  }
}

@media screen and (min-width: 800px) {
  .tags {
    font-size: 1.5vw;
  }
}

@media screen and (min-width: 1200px) {
  .tags {
    font-size: 1vw;
  }

  .padding {
    padding-bottom: 4px;
    padding-left: 2px;
    padding-right: 2px;
  }
}
</style>
