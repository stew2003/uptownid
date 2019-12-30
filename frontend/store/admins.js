export const state = () => ({
  all: []
})

export const mutations = {
  SET_ADMINS(state, admins) {
    state.all = admins
  },

  ADD_ADMIN(state, admin) {
    state.all.push({
      uid: admin.uid,
      name: admin.name,
      email: admin.email
    })
  },

  REMOVE_ADMIN(state, deletedUid) {
    state.all = state.all.filter((admin) => admin.uid !== deletedUid)
  }
}

export const actions = {
  async add_admin({ commit }, admin) {
    try {
      const newAdmin = await this.$axios.$post('/admin', admin)
      commit('ADD_ADMIN', newAdmin)
      return
    } catch (err) {
      throw err
    }
  },

  async remove_admin({ commit }, uid) {
    try {
      await this.$axios.$delete(`/admin?uid=${uid}`)
      commit('REMOVE_ADMIN', uid)
      return
    } catch (err) {
      throw err
    }
  },

  async get_admins({ commit }) {
    try {
      const admins = await this.$axios.$get('/admins')
      commit('SET_ADMINS', admins)
      return
    } catch (err) {
      throw err
    }
  }
}
