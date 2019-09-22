import formData from '@/plugins/FormData'

export const state = () => ({
  all: [],
  defaultPartMeta: null
})

export const mutations = {
  SET_PART_META(state, partMeta) {
    state.all = partMeta
  },

  SAVE_PART_META(state, savedPartMeta) {
    state.all.push(savedPartMeta)
  },

  EDIT_PART_META(state, editedPartMeta) {
    for (let i = 0; i < state.all.length; i++) {
      if (state.all[i].pmid === editedPartMeta.pmid) {
        state.all.splice(i, 1, editedPartMeta)
        break
      }
    }
  },

  DELETE_PART_META(state, deletedPartMeta) {
    for (let i = 0; i < state.all.length; i++) {
      if (state.all[i].pmid === deletedPartMeta.pmid) {
        state.all.splice(i, 1)
        break
      }
    }
  },

  SET_DEFAULT_PART_META(state, defaultPartMeta) {
    state.defaultPartMeta = defaultPartMeta
  }
}

export const actions = {
  async add_part_meta({ commit }, partMeta) {
    try {
      const newPartMeta = await this.$axios.$post(
        '/upload/partMeta',
        formData(partMeta),
        {
          headers: { 'Content-Type': 'multipart/form-data' }
        }
      )
      commit('SAVE_PART_META', newPartMeta)
      return
    } catch (err) {
      throw err
    }
  },

  async edit_part_meta({ commit }, partMeta) {
    try {
      const editedPartMeta = await this.$axios.$post(
        '/edit/partMeta',
        formData(partMeta),
        {
          headers: { 'Content-Type': 'multipart/form-data' }
        }
      )
      commit('EDIT_PART_META', editedPartMeta)
      return
    } catch (err) {
      throw err
    }
  },

  async delete_part_meta({ commit }, partMeta) {
    try {
      await this.$axios.$post('/delete/partMeta', partMeta)
      commit('DELETE_PART_META', partMeta)
      return
    } catch (err) {
      throw err
    }
  },

  async get_part_meta({ commit }, pid) {
    try {
      const { partMeta, defaultPartMeta } = await this.$axios.$get(
        `/get/partMeta?pid=${pid}`
      )
      commit('SET_PART_META', partMeta)
      commit('SET_DEFAULT_PART_META', defaultPartMeta)
      return
    } catch (err) {
      throw err
    }
  }
}
