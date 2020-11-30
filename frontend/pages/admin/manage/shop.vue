<template>
  <v-container fluid>
    <v-row justify="center">
      <ShopItem
        v-for="item in shop"
        :key="`item-${item.shoid}`"
        :item="item"
        @delete-item="deleteItem($event)"
      />
      <v-col
        cols="6"
        sm="4"
        style="padding: 0px; padding-bottom: 4px; padding-left: 1px; padding-right: 1px;"
      >
        <v-card
          tile
          style="height: 100%; display: flex; align-items: center; justify-content: center;"
        >
          <NewItem />
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import ShopItem from '@/components/shop/admin/ShopItem.vue'
import NewItem from '@/components/shop/admin/dialogs/NewItem.vue'

export default {
  middleware: ['verify', 'auth'],
  components: {
    ShopItem,
    NewItem
  },
  computed: {
    shop() {
      return this.$store.state.shop.items
    }
  },
  async fetch() {
    try {
      await this.$store.dispatch('shop/get_shop')
    } catch (err) {
      this.$nuxt.error({
        message: err.response.data.message,
        statusCode: err.response.status
      })
    }
  }
}
</script>

<style></style>
