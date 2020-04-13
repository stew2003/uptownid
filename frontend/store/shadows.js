import formData from '@/plugins/FormData'

export const state = () => ({
  shadow: null
})

export const mutations = {
  SET_SHADOW(state, shadow) {
    state.shadow = shadow
  }
}

export const actions = {
  async add_shadow({ commit }, shadow) {
    try {
      const newShadow = await this.$axios.$post('/shadow', formData(shadow), {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      commit('SET_SHADOW', newShadow)
      return
    } catch (err) {
      throw err
    }
  },

  async edit_shadow({ commit }, shadow) {
    try {
      const editedShadow = await this.$axios.$put('/shadow', formData(shadow), {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      commit('SET_SHADOW', editedShadow)
      return
    } catch (err) {
      throw err
    }
  },

  async get_shadow({ commit }, sid) {
    try {
      const shadow = await this.$axios.$get(`/shadow?sid=${sid}`)
      commit('SET_SHADOW', shadow)
      return
    } catch (err) {
      throw err
    }
  }
}
