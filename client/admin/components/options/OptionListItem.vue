<template>
  <v-list-item class="px-0">
    <v-list-item-avatar>
      <spaces-image :path="path" />
    </v-list-item-avatar>
    <v-list-item-content>
      {{ friendlyName }}
    </v-list-item-content>
    <v-list-item-action>
      <edit-option-dialog v-bind="$props" />
    </v-list-item-action>
    <v-list-item-action>
      <delete-option-dialog :oid="oid" />
    </v-list-item-action>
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
    rid: {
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
