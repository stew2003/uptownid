<template>
  <v-list-item>
    <v-list-item-avatar size="72" tile>
      <ServerImage :src="meta.path" :contain="true" />
    </v-list-item-avatar>
    <v-spacer></v-spacer>
    <v-list-item-action>
      <EditMeta :meta="meta" :htmlId="htmlId" />
    </v-list-item-action>
    <v-list-item-action>
      <DeleteMeta :meta="meta" />
    </v-list-item-action>
  </v-list-item>
</template>

<script>
import EditMeta from '@/components/partMeta/dialogs/EditMeta.vue'
import DeleteMeta from '@/components/partMeta/dialogs/DeleteMeta.vue'
import ServerImage from '@/components/utils/ServerImage.vue'

export default {
  components: {
    EditMeta,
    DeleteMeta,
    ServerImage
  },
  props: {
    meta: {
      type: Object,
      required: true
    },
    htmlId: {
      type: String,
      required: true
    }
  }
}
</script>

<style></style>
