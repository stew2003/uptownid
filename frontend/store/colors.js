export const state = () => ({
  all: []
})

export const mutations = {
  SET_COLORS(state, colors) {
    state.all = colors
  },

  ADD_COLOR(state, color) {
    state.all.push({
      cid: color.cid,
      friendlyName: color.friendlyName,
      strictName: color.strictName,
      iconPath: color.iconPath
    })
  },

  REMOVE_COLOR(state, deletedCid) {
    state.all = state.all.filter((color) => color.cid !== deletedCid)
  }
}

export const actions = {
  async add_color({ commit }, color) {
    try {
      const formData = new FormData()
      formData.append('strictName', color.strictName)
      formData.append('friendlyName', color.friendlyName)
      formData.append('icon', color.file)
      const newColor = await this.$axios.$post('/upload/color', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      commit('ADD_COLOR', newColor)
      return
    } catch (err) {
      throw err
    }
  },

  async remove_color({ commit }, color) {
    try {
      await this.$axios.$post('/delete/color', color)
      commit('REMOVE_COLOR', color.cid)
      return
    } catch (err) {
      throw err
    }
  },

  async get_colors({ commit }) {
    try {
      const colors = await this.$axios.$get('/get/colors')
      commit('SET_COLORS', colors)
      return
    } catch (err) {
      throw err
    }
  }
}
