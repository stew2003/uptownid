export const state = () => ({ all: [] })

export const mutations = {
  // set the state of rings to a specific value
  SET(state, rings) {
    state.all = rings
  },

  // add a ring to the state
  ADD(state, newRing) {
    state.all.push(newRing)
  },

  // edit a ring
  EDIT(state, editedRing) {
    const index = state.all.findIndex((ring) => ring.rid === editedRing.rid)
    if (index === -1) return
    state.all.splice(index, 1, editedRing)
  },

  // delete a ring from the state
  DELETE(state, deletedRid) {
    state.all = state.all.filter((ring) => ring.rid !== deletedRid)
  },
}

export const actions = {
  // get all rings and set the state
  async get({ commit }) {
    const rings = await this.$axios.$get('/rings')
    commit('SET', rings)
  },

  // post a new ring to the backend and add it to the state
  async add({ commit }, ring) {
    const newRing = await this.$axios.$post('/ring', ring)
    commit('ADD', newRing)
  },

  // edit an existing ring and update the state
  async edit({ commit }, ring) {
    const editedRing = await this.$axios.$put('/ring', ring)
    commit('EDIT', editedRing)
  },

  // delete a ring on the backend and remove it from the state
  async delete({ commit }, rid) {
    await this.$axios.$delete('/ring', { params: { rid } })
    commit('DELETE', rid)
  },
}
