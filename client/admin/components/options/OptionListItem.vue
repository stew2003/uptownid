<template>
  <v-list-item class="px-0">
    <v-list-item-avatar>
      <spaces-image :path="path" />
    </v-list-item-avatar>
    <v-list-item-content>
      {{ friendlyName }}
    </v-list-item-content>
  </v-list-item>
</template>

<script>
export default {
  name: 'OptionListItem',
  props: {
    oid: {
      type: Number,
      required: true,
    },
    path: {
      type: String,
      required: true,
    },
    friendlyName: {
      type: String,
      required: true,
    },
  },
}
</script>
