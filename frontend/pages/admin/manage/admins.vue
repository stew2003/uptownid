<template>
  <v-container>
    <v-row justify="center">
      <v-col cols="6">
        <v-card>
          <v-card-title>
            Manage admins
          </v-card-title>
          <v-divider></v-divider>
          <v-card-text>
            <v-list dense>
              <AdminItem
                v-for="admin in admins"
                :admin="admin"
                :key="`admin-${admin.uid}`"
              />
              <v-list-item>
                <NewAdmin style="margin: auto;" />
              </v-list-item>
            </v-list>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import AdminItem from '@/components/admin/AdminItem.vue'
import NewAdmin from '@/components/admin/dialogs/NewAdmin.vue'

export default {
  middleware: ['auth', 'verify'],
  components: {
    NewAdmin,
    AdminItem
  },
  computed: {
    admins() {
      return this.$store.state.admins.all
    }
  },
  async fetch() {
    try {
      await this.$store.dispatch('admins/get_admins')
    } catch (err) {
      this.$nuxt.error({
        message: err.response.data.message,
        statusCode: err.response.status
      })
    }
  }
}
</script>
