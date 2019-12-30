<template>
  <v-list-item>
    <v-list-item-content>
      {{ admin.name }} ({{ admin.email }})
    </v-list-item-content>
    <v-spacer></v-spacer>
    <v-list-item-action>
      <DeleteAdmin :admin="admin" />
    </v-list-item-action>
  </v-list-item>
</template>

<script>
import DeleteAdmin from '@/components/admin/dialogs/DeleteAdmin.vue'

export default {
  components: {
    DeleteAdmin
  },
  props: {
    admin: {
      type: Object,
      required: true
    }
  }
}
</script>

<style></style>
