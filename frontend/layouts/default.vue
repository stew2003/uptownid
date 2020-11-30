<template>
  <v-app dark>
    <Snackbar />

    <v-navigation-drawer v-model="drawer" fixed disable-resize-watcher app>
      <v-list>
        <v-list-item to="/" nuxt>
          <v-list-item-action>
            <v-icon>mdi-home</v-icon>
          </v-list-item-action>
          <v-list-item-content>
            <v-list-item-title>Home</v-list-item-title>
          </v-list-item-content>
        </v-list-item>
        <v-list-group
          v-if="this.$auth.loggedIn"
          prepend-icon="mdi-tune"
          value="true"
        >
          <template v-slot:activator>
            <v-list-item-title>Admin</v-list-item-title>
          </template>
          <v-list-item
            v-for="(item, i) in adminItems"
            :key="i"
            :to="item.to"
            nuxt
          >
            <v-list-item-content>
              <v-list-item-title>{{ item.title }}</v-list-item-title>
            </v-list-item-content>
            <v-list-item-action>
              <v-icon> {{ item.icon }} </v-icon>
            </v-list-item-action>
          </v-list-item>
        </v-list-group>
      </v-list>
    </v-navigation-drawer>
    <v-app-bar fixed app>
      <v-app-bar-nav-icon @click.stop="drawer = !drawer" />
      <v-toolbar-title>{{ title }}</v-toolbar-title>
      <v-spacer></v-spacer>
      <v-btn v-if="$auth.loggedIn" @click="logout" text>Logout</v-btn>
    </v-app-bar>
    <v-main>
      <nuxt />
    </v-main>
    <v-footer fixed app>
      <span>&copy; 2019</span>
    </v-footer>
  </v-app>
</template>

<script>
import Snackbar from '@/components/utils/Snackbar.vue'

export default {
  components: {
    Snackbar
  },
  data() {
    return {
      title: 'UptownID Lab',
      drawer: false,
      adminItems: [
        {
          title: 'Admins',
          icon: 'mdi-account',
          to: '/admin/manage/admins'
        },
        {
          title: 'Options',
          icon: 'mdi-checkbox-blank-circle',
          to: '/admin/manage/options'
        },
        {
          title: 'Shop',
          icon: 'mdi-store',
          to: '/admin/manage/shop'
        },
        {
          title: 'Add Shoe',
          icon: 'mdi-plus',
          to: '/admin/shoe/add'
        },
        {
          title: 'Edit Shoe',
          icon: 'mdi-pencil',
          to: '/admin/shoe/edit'
        },
        {
          title: 'Gallery',
          icon: 'mdi-image',
          to: '/admin/manage/gallery'
        }
      ]
    }
  },
  methods: {
    async logout() {
      await this.$auth.logout()
      this.$router.push('/')
    }
  }
}
</script>
