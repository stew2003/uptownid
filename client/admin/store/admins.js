export const state = () => ({ all: [] })

export const mutations = {
  // set the state of admins to a specific value
  SET(state, admins) {
    state.all = admins
  },

  // add an admin to the state
  ADD(state, newAdmin) {
    state.all.push(newAdmin)
  },

  // delete an admin from the state
  DELETE(state, deletedAid) {
    state.all = state.all.filter((admin) => admin.aid !== deletedAid)
  },
}

export const actions = {
  // get all admins and set the state
  async get({ commit }) {
    const admins = await this.$axios.$get('/admins')
    commit('SET', admins)
  },

  // post a new admin to the backend and add it to the state
  async add({ commit }, admin) {
    const newAdmin = await this.$axios.$post('/admin', admin)
    commit('ADD', newAdmin)
  },

  // delete an admin on the backend and remove it from the state
  async delete({ commit }, aid) {
    await this.$axios.$delete('/admin', { params: { aid } })
    commit('DELETE', aid)
  },
}
