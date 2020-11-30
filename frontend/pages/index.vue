<template>
  <v-container fluid style="height: 90%;">
    <Editor />
  </v-container>
</template>
<script>
import Editor from '@/components/editor/Editor.vue'

export default {
  layout: 'user',
  components: {
    Editor
  },
  async fetch() {
    try {
      this.$store.commit('shop/SET_CUR_SHOP_ITEM', null)
      this.$store.commit('parts/SET_SAVED_PARTS', [])
      this.$store.commit('partMeta/SET_PART_META', [])
      this.$store.commit('options/SET_OPTIONS', [])
      this.$store.commit('shadows/SET_SHADOW', {})
      this.$store.commit('shoes/SET_CUR_SHOE', null)

      await this.$store.dispatch('rings/get_rings')
      await this.$store.dispatch('shoes/get_available_shoes')

      if (this.$store.state.shoes.all.length === 1) {
        await this.$store.dispatch(
          'shoes/set_shoe',
          this.$store.state.shoes.all[0].sid
        )
      }
    } catch (err) {
      this.$nuxt.error({
        message: err.response.data.message,
        statusCode: err.response.status
      })
    }
  },
  mounted() {
    document.getElementById('background').classList.remove('white')
  }
}
</script>
