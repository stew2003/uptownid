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
      friendlyName: option.friendlyName,
      strictName: option.strictName,
      iconPath: option.iconPath
    })
  },

  REMOVE_OPTION(state, deletedOid) {
    state.all = state.all.filter((option) => option.oid !== deletedOid)
  },

  PARSE_ROWS(state) {
    state.rows = {}
    for (let i = 0; i < state.all.length; i++) {
      if (state.rows[state.all[i].row] !== undefined) {
        state.rows[state.all[i].row].length += 1
      } else {
        state.rows[state.all[i].row] = { length: 1, curIndex: 0 }
      }
    }
  },

  INCREMENT_INDEX(state, row) {
    state.rows[row].curIndex += 1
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

  async reorder({ commit, state }) {
    try {
      await this.$axios.put('/options/reorder', state.all)
    } catch (err) {
      throw err
    }
  }
}
