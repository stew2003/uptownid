<template>
  <loading-dialog
    icon="mdi-minus"
    icon-color="error"
    title="Delete Option"
    :loading="loading"
    right-button="delete"
    @submit="deleteRing()"
  >
    <div class="pt-5">
      Are you sure you want to delete? All colors that reference this ring will
      be deleted as well, along with all parts that reference those colors.
    </div>
  </loading-dialog>
</template>

<script>
export default {
  name: 'DeleteRingDialog',
  props: {
    rid: {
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
    async deleteRing() {
      this.loading = true

      // call to the server and update store
      await this.$store.dispatch('rings/delete', this.rid)

      this.loading = false
    },
  },
}
</script>
