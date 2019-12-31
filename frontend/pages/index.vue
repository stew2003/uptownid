<template>
  <v-container fluid>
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
  data() {
    return {
      step: 0,
      sid: 0,
      curPid: 0,
      curOid: 0,
      scale: 2 / 3,
      selectRules: [(v) => !!v || 'Selection is required']
    }
  },
  async fetch({ store, error }) {
    try {
      store.commit('parts/SET_SAVED_PARTS', [])
      store.commit('partMeta/SET_PART_META', [])
      store.commit('options/SET_OPTIONS', [])

      await store.dispatch('rings/get_rings')
      await store.dispatch('shoes/get_available_shoes')
      await store.dispatch('shoes/set_shoe', store.state.shoes.all[0].sid)
    } catch (err) {
      error({
        message: err.response.data.message,
        statusCode: err.response.status
      })
    }
  }
}
</script>
