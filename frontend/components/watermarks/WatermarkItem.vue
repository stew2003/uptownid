<template>
  <div style="color: grey;">
    <NewWatermark v-if="!watermark" />
    <v-row v-else>
      <v-col cols="2" offset="2" outline>
        <v-card color="grey">
          <ServerImage :src="watermark.path" :contain="true" />
        </v-card>
      </v-col>
      <v-spacer></v-spacer>
      <v-col cols="3" class="d-flex justify-center align-center">
        <EditWatermark />
      </v-col>
    </v-row>
  </div>
</template>

<script>
import ServerImage from '@/components/utils/ServerImage.vue'
import NewWatermark from '@/components/watermarks/dialogs/NewWatermark.vue'
import EditWatermark from '@/components/watermarks/dialogs/EditWatermark.vue'

export default {
  name: 'ShadowItem',
  components: {
    ServerImage,
    NewWatermark,
    EditWatermark
  },
  computed: {
    watermark() {
      return this.$store.state.watermarks.watermark
    }
  }
}
</script>

<style></style>
