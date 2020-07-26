<template>
  <v-row justify="center">
    <v-col cols="8">
      <v-card>
        <v-card-title>
          Manage Admins
        </v-card-title>

        <v-divider> </v-divider>

        <v-card-text>
          <v-list dense>
            <admin-list-item
              v-for="admin in admins"
              :key="`admin-${admin.uid}`"
              v-bind="admin"
            />

            <!-- new admin button always at bottom -->
            <v-divider></v-divider>
            <new-admin-list-item />
          </v-list>
        </v-card-text>
      </v-card>
    </v-col>
  </v-row>
</template>

<script>
import { mapState } from 'vuex'

export default {
  middleware: ['auth'],
  async fetch() {
    // get the admins from the server and set the store
    await this.$store.dispatch('admins/get')
  },
  computed: mapState({ admins: (state) => state.admins.all }),
}
</script>
