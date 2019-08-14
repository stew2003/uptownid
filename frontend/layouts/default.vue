<template>
  <v-app dark>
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
      <v-btn v-if="$auth.loggedIn" text @click="logout">Logout</v-btn>
    </v-app-bar>
    <v-content>
      <v-container fluid>
        <nuxt />
      </v-container>
    </v-content>
    <v-footer fixed app>
      <span>&copy; 2019</span>
    </v-footer>
  </v-app>
</template>

<script>
const Cookie = process.client ? require('js-cookie') : undefined

export default {
  data() {
    return {
      title: 'UptownID Lab',
      drawer: false,
      adminItems: [
        {
          title: 'Color/Material',
          icon: 'mdi-settings',
          to: '/admin/management'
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
        }
      ]
    }
  },
  methods: {
    async logout() {
      await this.$auth.logout()
      Cookie.remove('admin')
      this.$router.push('/')
    }
  }
}
</script>
