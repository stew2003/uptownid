<template>
  <v-container
    style="align-items: start; justify-content: center; width: 95%;"
    fluid
    fill-height
    class="pt-0"
  >
    <v-row justify="start">
      <ShopItem
        @checkout="checkout(item.shoid)"
        v-for="item in shop"
        :key="`item-${item.shoid}`"
        :item="item"
      />
    </v-row>
  </v-container>
</template>

<script>
import ShopItem from '@/components/shop/ShopItem.vue'

export default {
  layout: 'user',
  components: {
    ShopItem
  },
  computed: {
    shop() {
      return this.$store.state.shop.items
    }
  },
  async fetch() {
    try {
      this.$store.commit('shoes/SET_CUR_SHOE', null)
      await this.$store.dispatch('shop/get_shop')
    } catch (err) {
      this.$nuxt.error({
        message: err.response.data.message,
        statusCode: err.response.status
      })
    }
  },
  mounted() {
    document.getElementById('background').classList.add('white')
  },
  methods: {
    checkout(shoid) {
      this.$store.commit('shop/SET_CUR_SHOP_ITEM', shoid)
      this.$router.push('/cart')
    }
  }
}
</script>
