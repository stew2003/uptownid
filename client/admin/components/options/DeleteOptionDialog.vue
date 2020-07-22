<template>
  <loading-dialog
    icon="mdi-delete"
    icon-color="error"
    title="Delete Option"
    :loading="loading"
    right-button="delete"
    @submit="deleteOption()"
  >
    <div class="pt-5">
      Are you sure you want to delete? All parts that reference this color will
      be deleted as well.
    </div>
  </loading-dialog>
</template>

<script>
export default {
  name: 'DeleteOptionDialog',
  props: {
    oid: {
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
    async deleteOption() {
      this.loading = true

      // call to the server and update store
      await this.$store.dispatch('options/delete', this.oid)

      this.loading = false
    },
  },
}
</script>
