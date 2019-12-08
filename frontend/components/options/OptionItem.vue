<template>
  <v-list-item>
    <v-list-item-avatar size="25px">
      <ServerImage :src="option.iconPath" />
    </v-list-item-avatar>
    <v-list-item-content>
      {{ option.friendlyName }}
    </v-list-item-content>
    <v-list-item-action>
      <EditOption :option="option" />
    </v-list-item-action>
    <v-list-item-action>
      <DeleteOption :option="option" />
    </v-list-item-action>
  </v-list-item>
</template>

<script>
import EditOption from '@/components/options/dialogs/EditOption.vue'
import DeleteOption from '@/components/options/dialogs/DeleteOption.vue'
import ServerImage from '@/components/utils/ServerImage.vue'

export default {
  components: {
    EditOption,
    DeleteOption,
    ServerImage
  },
  props: {
    option: {
      type: Object,
      required: true
    }
  }
}
</script>

<style></style>
