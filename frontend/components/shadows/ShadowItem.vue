<template>
  <div>
    <NewShadow v-if="!shadow" />
    <v-row v-else>
      <v-col cols="6">
        <ServerImage :src="shadow.path" :contain="true" />
      </v-col>
      <v-spacer></v-spacer>
      <v-col cols="3" class="d-flex justify-center align-center">
        <EditShadow />
      </v-col>
    </v-row>
  </div>
</template>

<script>
import ServerImage from '@/components/utils/ServerImage.vue'
import NewShadow from '@/components/shadows/dialogs/NewShadow.vue'
import EditShadow from '@/components/shadows/dialogs/EditShadow.vue'

export default {
  name: 'ShadowItem',
  components: {
    ServerImage,
    NewShadow,
    EditShadow
  },
  computed: {
    shadow() {
      return this.$store.state.shadows.shadow
    }
  }
}
</script>

<style></style>
