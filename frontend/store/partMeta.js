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

  DELETE_PART_META(state, deletedPmid) {
    for (let i = 0; i < state.all.length; i++) {
      if (state.all[i].pmid === deletedPmid) {
        state.all.splice(i, 1)
        break
      }
    }
  },

  REPLACE_PART_META(state, partMeta) {
    for (let i = 0; i < state.all.length; i++) {
      if (state.all[i].pid === partMeta.pid) {
        state.all.splice(i, 1, partMeta)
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
        '/partMeta',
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
      const editedPartMeta = await this.$axios.$put(
        '/partMeta',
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

  async delete_part_meta({ commit }, pmid) {
    try {
      await this.$axios.$delete(`/partMeta?pmid=${pmid}`)
      commit('DELETE_PART_META', pmid)
      return
    } catch (err) {
      throw err
    }
  },

  async get_part_meta({ commit }, pid) {
    try {
      const { partMeta, defaultPartMeta } = await this.$axios.$get(
        `/partMeta?pid=${pid}`
      )
      commit('SET_PART_META', partMeta)
      commit('SET_DEFAULT_PART_META', defaultPartMeta)
      return
    } catch (err) {
      throw err
    }
  },

  async get_default_meta({ commit }, sid) {
    try {
      const partMeta = await this.$axios.$get(`/partMeta/default?sid=${sid}`)
      commit('SET_PART_META', partMeta)
    } catch (err) {
      throw err
    }
  },

  async replace_part_meta({ commit, state }, { pid, oid }) {
    try {
      const partMeta = await this.$axios.$get(`/partMeta?pid=${pid}&oid=${oid}`)
      commit('REPLACE_PART_META', partMeta)
    } catch (err) {
      throw err
    }
  }
}
