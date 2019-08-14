export const state = () => ({
  all: []
})

export const mutations = {
  SET_MATERIALS(state, materials) {
    state.all = materials
  },

  ADD_MATERIAL(state, material) {
    state.all.push({
      mid: material.mid,
      friendlyName: material.friendlyName,
      strictName: material.strictName,
      iconPath: material.iconPath
    })
  },

  REMOVE_MATERIAL(state, deletedMid) {
    state.all = state.all.filter((material) => material.mid !== deletedMid)
  }
}

export const actions = {
  async add_material({ commit }, material) {
    try {
      const formData = new FormData()
      formData.append('strictName', material.strictName)
      formData.append('friendlyName', material.friendlyName)
      formData.append('icon', material.file)
      const newMaterial = await this.$axios.$post(
        '/upload/material',
        formData,
        {
          headers: { 'Content-Type': 'multipart/form-data' }
        }
      )
      commit('ADD_MATERIAL', newMaterial)
    } catch (err) {
      throw err
    }
  },

  async remove_material({ commit }, material) {
    try {
      await this.$axios.$post('/delete/material', material)
      commit('REMOVE_MATERIAL', material.mid)
    } catch (err) {
      throw err
    }
  },

  async get_materials({ commit }) {
    try {
      const materials = await this.$axios.$get('/get/materials')
      commit('SET_MATERIALS', materials)
      return
    } catch (err) {
      throw err
    }
  }
}
