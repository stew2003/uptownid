<template>
  <div>
    <v-dialog v-model="dialog" max-width="800px">
      <template v-slot:activator="{ on }">
        <v-btn v-on="on" text fab small>
          <v-icon>mdi-plus</v-icon>
        </v-btn>
      </template>
      <v-card>
        <v-card-title>New Admin</v-card-title>
        <v-divider></v-divider>
        <v-form ref="newAdmin" lazy-validation>
          <v-card-text>
            <v-row>
              <v-col cols="12">
                <v-text-field
                  v-model="name"
                  :rules="nameRules"
                  prepend-icon="mdi-account"
                  label="Name"
                ></v-text-field>
              </v-col>
            </v-row>
            <v-row>
              <v-col cols="12">
                <v-text-field
                  v-model="email"
                  :rules="emailRules"
                  prepend-icon="mdi-at"
                  label="Email"
                ></v-text-field>
              </v-col>
            </v-row>
          </v-card-text>
          <v-divider></v-divider>
          <v-card-actions>
            <v-btn @click="dialog = false" color="error" text>Close</v-btn>
            <v-spacer></v-spacer>
            <v-btn @click="newAdmin" color="success" text>Save</v-btn>
          </v-card-actions>
        </v-form>

        <v-overlay :value="loading" absolute>
          <v-progress-circular indeterminate size="64"></v-progress-circular>
        </v-overlay>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
export default {
  name: 'NewAdmin',
  data() {
    return {
      dialog: false,
      loading: false,
      name: '',
      email: '',
      nameRules: [(v) => !!v || 'Name is required'],
      emailRules: [(v) => !!v || 'Email is required']
    }
  },
  methods: {
    async newAdmin() {
      if (this.$refs.newAdmin.validate()) {
        try {
          this.loading = true
          await this.$store.dispatch('admins/add_admin', {
            name: this.name,
            email: this.email
          })
          this.loading = false
          this.dialog = false
          this.$store.commit('snackbar/SHOW', {
            message: 'Admin Saved',
            color: 'success'
          })
        } catch (err) {
          this.$nuxt.error({
            message: err.response.data.message,
            statusCode: err.response.status
          })
        }
      }
    }
  }
}
</script>
