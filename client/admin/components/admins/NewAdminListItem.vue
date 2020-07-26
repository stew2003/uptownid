<template>
  <v-list-item>
    <v-form ref="newAdminForm" lazy-validation class="w-full">
      <v-row align="center" class="px-3">
        <friendly-name-input v-model="name" label="Admin Name" />
        <v-text-field
          v-model="email"
          :rules="emailRules"
          prepend-icon="mdi-at"
          label="Admin Email"
          class="ml-2"
        ></v-text-field>
        <v-btn fab small color="primary ml-2" @click="newAdmin">
          <v-icon>mdi-plus</v-icon>
        </v-btn>
      </v-row>
    </v-form>

    <v-overlay :value="loading" absolute>
      <v-progress-circular indeterminate size="64"></v-progress-circular>
    </v-overlay>
  </v-list-item>
</template>

<script>
import { emailRules } from '@/shared/rules'

export default {
  name: 'NewAdminListItem',
  data() {
    return { loading: false, name: '', email: '', emailRules }
  },
  methods: {
    // request to create a new admin
    async newAdmin() {
      // attempt to validate the form
      if (this.$refs.newAdminForm.validate()) {
        this.loading = true

        // call to the server and update the store
        await this.$store.dispatch('admins/add', {
          name: this.name,
          email: this.email,
        })

        this.loading = false
      }
    },
  },
}
</script>

<style scoped>
.w-full {
  width: 100%;
}
</style>
