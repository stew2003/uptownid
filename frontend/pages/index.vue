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
  async fetch({ store, error }) {
    try {
      store.commit('parts/SET_SAVED_PARTS', [])
      store.commit('partMeta/SET_PART_META', [])
      store.commit('options/SET_OPTIONS', [])
      store.commit('shadows/SET_SHADOW', {})
      store.commit('shoes/SET_CUR_SHOE', null)

      await store.dispatch('rings/get_rings')
      await store.dispatch('shoes/get_available_shoes')

      if (store.state.shoes.all.length === 1) {
        await store.dispatch('shoes/set_shoe', store.state.shoes.all[0].sid)
      }
    } catch (err) {
      error({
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
