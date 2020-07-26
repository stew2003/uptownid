<template>
  <loading-dialog
    icon="mdi-delete"
    icon-color="error"
    title="Delete Admin"
    :loading="loading"
    right-button="delete"
    @submit="deleteAdmin()"
  >
    <div class="pt-5">
      The admin with this email will no longer be able to access the admin
      portal
    </div>
  </loading-dialog>
</template>

<script>
export default {
  name: 'DeleteAdminDialog',
  props: {
    aid: {
      type: Number,
      required: true,
    },
  },
  data() {
    return {
      loading: false,
    }
  },
  methods: {
    // request to delete the option
    async deleteAdmin() {
      this.loading = true

      // call to the server and update store
      await this.$store.dispatch('admins/delete', this.aid)

      this.loading = false
    },
  },
}
</script>
