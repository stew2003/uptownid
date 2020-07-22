import toFormData from '@/shared/toFormData'

export const state = () => ({ all: [] })

export const mutations = {
  // set the state of options to a specific value
  SET(state, options) {
    state.all = options
  },

  // add an option to the state
  ADD(state, newOption) {
    state.all.push(newOption)
  },

  // edit an option
  EDIT(state, editedOption) {
    const index = state.all.findIndex(
      (option) => option.oid === editedOption.oid
    )
    if (index === -1) return
    state.all.splice(index, 1, editedOption)
  },

  // delete an option from the state
  DELETE(state, deletedOid) {
    state.all = state.all.filter((option) => option.oid !== deletedOid)
  },
}

export const actions = {
  // get all options and set the state
  async get({ commit }) {
    const options = await this.$axios.$get('/options')
    commit('SET', options)
  },

  // get all options for a given part and set the state
  async get_by_part({ commit }, oid) {
    const options = await this.$axios.$get('/options', { query: { oid } })
    commit('SET', options)
  },

  // post a new option to the backend and add it to the state
  async add({ commit }, option) {
    const newOption = await this.$axios.$post('/option', toFormData(option))
    commit('ADD', newOption)
  },

  // edit an existing option and update the state
  async edit({ commit }, option) {
    const editedOption = await this.$axios.$put('/option', toFormData(option))
    commit('EDIT', editedOption)
  },

  // reorder the options in a ring and update the state
  async reorder({ commit }, options) {
    // get rid of flicker by setting first
    commit('SET', options)

    const orderedOptions = await this.$axios.$put('/options/reorder', options)
    // make sure it is up to date with api
    commit('SET', orderedOptions)
  },

  // delete an option on the backend and remove it from the state
  async delete({ commit }, oid) {
    await this.$axios.$delete('/option', { params: { oid } })
    commit('DELETE', oid)
  },
}

export const getters = {
  // get all options by a specific rid
  getByRid: (state) => (rid) => {
    return state.all.filter((option) => option.rid === rid)
  },
}
