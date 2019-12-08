export const state = () => ({
  all: []
})

export const mutations = {
  SET_RINGS(state, rings) {
    state.all = rings
  },

  ADD_RING(state, ring) {
    state.all.push({
      rid: ring.rid,
      friendlyName: ring.friendlyName,
      strictName: ring.strictName
    })
  },

  EDIT_RING(state, ring) {
    for (let i = 0; i < state.all.length; i++) {
      if (state.all[i].rid === ring.rid) {
        state.all.splice(i, 1, ring)
        break
      }
    }
  },

  REMOVE_RING(state, deletedRid) {
    state.all = state.all.filter((ring) => ring.rid !== deletedRid)
  }
}

export const actions = {
  async add_ring({ commit }, ring) {
    try {
      const newRing = await this.$axios.$post('/ring', ring)
      commit('ADD_RING', newRing)
      return
    } catch (err) {
      throw err
    }
  },

  async edit_ring({ commit }, ring) {
    try {
      const editedRing = await this.$axios.$put('/ring', ring)
      commit('EDIT_RING', editedRing)
      return
    } catch (err) {
      throw err
    }
  },

  async remove_ring({ commit }, rid) {
    try {
      await this.$axios.$delete(`/ring?rid=${rid}`)
      commit('REMOVE_RING', rid)
      return
    } catch (err) {
      throw err
    }
  },

  async get_rings({ commit }) {
    try {
      const rings = await this.$axios.$get('/rings')
      commit('SET_RINGS', rings)
      return
    } catch (err) {
      throw err
    }
  },

  async reorder({ commit, state }) {
    try {
      const rings = await this.$axios.put('/rings/reorder', state.all)
      commit('SET_RINGS', rings)
    } catch (err) {
      throw err
    }
  }
}
