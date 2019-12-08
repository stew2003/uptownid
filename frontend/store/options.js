import formData from '@/plugins/FormData'

export const state = () => ({
  all: [],
  rows: {}
})

export const mutations = {
  SET_OPTIONS(state, options) {
    state.all = options
  },

  ADD_OPTION(state, option) {
    state.all.push({
      oid: option.oid,
      rid: option.rid,
      friendlyName: option.friendlyName,
      strictName: option.strictName,
      iconPath: option.iconPath
    })
  },

  EDIT_OPTION(state, editedOption) {
    for (let i = 0; i < state.all.length; i++) {
      if (state.all[i].oid === editedOption.oid) {
        state.all.splice(i, 1, editedOption)
        break
      }
    }
  },

  REMOVE_OPTION(state, deletedOid) {
    state.all = state.all.filter((option) => option.oid !== deletedOid)
  }
}

export const actions = {
  async add_option({ commit }, option) {
    try {
      const newOption = await this.$axios.$post('/option', formData(option), {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      commit('ADD_OPTION', newOption)
      return
    } catch (err) {
      throw err
    }
  },

  async edit_option({ commit }, option) {
    try {
      const editedOption = await this.$axios.$put('/option', formData(option), {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      commit('EDIT_OPTION', editedOption)
    } catch (err) {
      throw err
    }
  },

  async remove_option({ commit }, oid) {
    try {
      await this.$axios.$delete(`/option?oid=${oid}`)
      commit('REMOVE_OPTION', oid)
      return
    } catch (err) {
      throw err
    }
  },

  async get_options({ commit }) {
    try {
      const options = await this.$axios.$get('/options')
      commit('SET_OPTIONS', options)
      return
    } catch (err) {
      throw err
    }
  },

  async get_part_options({ commit }, pid) {
    try {
      const options = await this.$axios.$get(`/options?pid=${pid}`)
      commit('SET_OPTIONS', options)
      return
    } catch (err) {
      throw err
    }
  },

  async reorder({ commit }, options) {
    try {
      const orderedOptions = await this.$axios.put('/options/reorder', options)
      commit('SET_OPTIONS', orderedOptions.data)
      return
    } catch (err) {
      throw err
    }
  }
}

export const getters = {
  getByRid: (state) => (rid) => {
    return state.all.filter((option) => option.rid === rid)
  }
}
