<template>
  <v-app>
    <!-- navigation drawer does not open on resize -->
    <v-navigation-drawer v-model="drawer" app disable-resize-watcher>
      <!-- drawer header -->
      <v-list-item>
        <v-list-item-content>
          <v-list-item-title class="title">
            Admin Dashboard
          </v-list-item-title>
        </v-list-item-content>
      </v-list-item>

      <v-divider></v-divider>

      <!-- nav bar icon list -->
      <v-list dense nav>
        <v-list-item v-for="item in items" :key="item.title" :to="item.to" nuxt>
          <v-list-item-icon>
            <v-icon>{{ item.icon }}</v-icon>
          </v-list-item-icon>

          <v-list-item-content>
            <v-list-item-title>{{ item.title }}</v-list-item-title>
          </v-list-item-content>
        </v-list-item>
      </v-list>
    </v-navigation-drawer>

    <!-- app bar -->
    <v-app-bar app>
      <v-app-bar-nav-icon @click="drawer = !drawer"></v-app-bar-nav-icon>
      <v-toolbar-title>UptownID</v-toolbar-title>
      <v-spacer></v-spacer>
      <v-btn v-if="$auth.loggedIn" text @click="logout">
        <v-icon left>mdi-logout</v-icon> Logout
      </v-btn>
    </v-app-bar>

    <!-- auto scale to device -->
    <v-main>
      <!-- add appropriate gutters to each page -->
      <v-container fluid>
        <nuxt />
      </v-container>
    </v-main>

    <v-footer app>
      <span>&copy; 2020</span>
    </v-footer>
  </v-app>
</template>

<script>
export default {
  data() {
    return {
      drawer: null, // open on desktop, closed on mobile,
      items: [
        {
          title: 'Admins',
          icon: 'mdi-account',
          to: '/admins',
        },
        {
          title: 'Options',
          icon: 'mdi-checkbox-blank-circle',
          to: '/',
        },
        {
          title: 'Add Shoe',
          icon: 'mdi-plus',
          to: '/shoe/add',
        },
        {
          title: 'Edit Shoe',
          icon: 'mdi-pencil',
          to: '/shoe/edit',
        },
        {
          title: 'Gallery',
          icon: 'mdi-image',
          to: '/gallery',
        },
      ],
    }
  },
  methods: {
    async logout() {
      await this.$auth.logout()
    },
  },
}
</script>
