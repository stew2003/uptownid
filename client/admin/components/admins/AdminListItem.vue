<template>
  <v-list-item>
    <v-list-item-content> {{ name }} ({{ email }}) </v-list-item-content>
    <v-list-item-action>
      <DeleteAdminDialog :aid="aid" />
    </v-list-item-action>
  </v-list-item>
</template>

<script>
export default {
  props: {
    aid: {
      type: Number,
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
    },
  },
}
</script>
