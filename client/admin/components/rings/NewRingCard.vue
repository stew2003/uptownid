<template>
  <!-- auto-resizing -->
  <ring-card-container>
    <!-- center the icon -->
    <v-container fill-height>
      <loading-dialog
        icon="mdi-plus"
        icon-color="primary"
        title="New Ring"
        :loading="loading"
        @submit="newRing()"
      >
        <v-form ref="newRingForm" lazy-validation>
          <v-row align="end">
            <v-col cols="12">
              <friendly-name-input v-model="friendlyName" label="Ring Name" />
            </v-col>
          </v-row>
        </v-form>
      </loading-dialog>
    </v-container>
  </ring-card-container>
</template>

<script>
export default {
  name: 'NewRingCard',
  data() {
    return { loading: false, friendlyName: '' }
  },
  methods: {
    // request to add a new ring
    async newRing() {
      this.loading = true

      await this.$store.dispatch('rings/add', {
        strictName: this.friendlyName.toLowerCase().split(' ').join('_'),
        friendlyName: this.friendlyName,
      })

      this.loading = false
    },
  },
}
</script>
