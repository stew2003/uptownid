<template>
  <div>
    <NewPreview v-if="!preview" />
    <v-row v-else>
      <v-col cols="6">
        <ServerImage :src="preview" :contain="true" />
      </v-col>
      <v-spacer></v-spacer>
      <v-col cols="3" class="d-flex justify-center align-center">
        <EditPreview />
      </v-col>
    </v-row>
  </div>
</template>

<script>
import ServerImage from '@/components/utils/ServerImage.vue'
import NewPreview from '@/components/shoes/preview/dialogs/NewPreview.vue'
import EditPreview from '@/components/shoes/preview/dialogs/EditPreview.vue'

export default {
  name: 'PreviewItem',
  components: {
    ServerImage,
    NewPreview,
    EditPreview
  },
  computed: {
    preview() {
      return this.$store.state.shoes.curShoe.preview
    }
  }
}
</script>

<style></style>
