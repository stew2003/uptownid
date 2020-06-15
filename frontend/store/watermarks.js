import formData from '@/plugins/FormData'

export const state = () => ({
  watermark: null
})

export const mutations = {
  SET_WATERMARK(state, watermark) {
    state.watermark = watermark
  }
}

export const actions = {
  async add_watermark({ commit }, watermark) {
    try {
      const newWatermark = await this.$axios.$post(
        '/watermark',
        formData(watermark),
        {
          headers: { 'Content-Type': 'multipart/form-data' }
        }
      )
      commit('SET_WATERMARK', newWatermark)
      return
    } catch (err) {
      throw err
    }
  },

  async edit_watermark({ commit }, watermark) {
    try {
      const editedWatermark = await this.$axios.$put(
        '/watermark',
        formData(watermark),
        {
          headers: { 'Content-Type': 'multipart/form-data' }
        }
      )
      commit('SET_WATERMARK', editedWatermark)
      return
    } catch (err) {
      throw err
    }
  },

  async get_watermark({ commit }, sid) {
    try {
      const watermark = await this.$axios.$get(`/watermark?sid=${sid}`)
      commit('SET_WATERMARK', watermark)
      return
    } catch (err) {
      throw err
    }
  }
}
