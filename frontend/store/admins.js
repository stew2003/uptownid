export const state = () => ({
  all: []
})

export const mutations = {
  SET_ADMINS(state, admins) {
    state.all = admins
  },

  ADD_ADMIN(state, admin) {
    state.all.push({
      aid: admin.aid,
      name: admin.name,
      email: admin.email
    })
  },

  REMOVE_ADMIN(state, deletedAid) {
    state.all = state.all.filter((admin) => admin.aid !== deletedAid)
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

  async remove_admin({ commit }, aid) {
    try {
      await this.$axios.$delete(`/admin?aid=${aid}`)
      commit('REMOVE_ADMIN', aid)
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
