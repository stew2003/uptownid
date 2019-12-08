<template>
  <v-container fluid style="height: 100%;">
    <Editor />
    <!-- <v-btn class="success" @click="download">Download</v-btn> -->
  </v-container>
</template>
<script>
import domtoimage from 'dom-to-image'
import { saveAs } from 'file-saver'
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
  },
  methods: {
    async selectShoe() {
      if (this.$refs.selectShoe.validate()) {
        try {
          await this.$store.dispatch('shoes/set_shoe', this.sid)
          this.step = 1
        } catch (err) {
          this.$nuxt.error({
            message: err.response.data.message,
            statusCode: err.response.status
          })
        }
      }
    },
    partClick(payload) {
      this.curPid = payload.pid
      this.curOid = payload.oid
    },
    async replaceMeta(oid) {
      await this.$store.dispatch('partMeta/replace_part_meta', {
        pid: this.curPid,
        oid
      })
    },
    download() {
      domtoimage.toBlob(document.getElementById('editor')).then(function(blob) {
        saveAs(blob, 'uptownid.png')
      })
    }
  }
}
</script>

<style scoped>
.activeIcon {
  filter: drop-shadow(0 0 0.5rem rgb(57, 167, 204));
  -webkit-filter: drop-shadow(0 0 0.5rem rgb(57, 167, 204));
}
</style>
