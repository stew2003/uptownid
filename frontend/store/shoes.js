import formData from '@/plugins/FormData'

export const state = () => ({
  all: [],
  curShoe: null,
  addStep: 0,
  editStep: 0
})

export const mutations = {
  SET_SHOES(state, shoes) {
    state.all = shoes
  },

  REMOVE_SHOE(state, deletedSid) {
    state.all = state.all.filter((shoe) => shoe.sid !== deletedSid)
  },

  SET_CUR_SHOE(state, shoe) {
    state.curShoe = shoe
  },

  EDIT_SHOE(state, shoe) {
    if (shoe.sid === state.curShoe.sid) {
      state.curShoe = shoe
    }

    for (let i = 0; i < state.all.length; i++) {
      if (state.all[i].sid === shoe.sid) {
        state.all[i] = shoe
      }
    }
  },

  INCREMENT_ADD_STEP(state) {
    state.addStep = state.addStep + 1
  },

  RESET_ADD_STEP(state) {
    state.addStep = 0
  },

  INCREMENT_EDIT_STEP(state) {
    state.editStep = state.editStep + 1
  },

  SET_EDIT_STEP(state, val) {
    state.editStep = val
  },

  RESET_EDIT_STEP(state) {
    state.editStep = 0
  }
}

export const actions = {
  async add_shoe({ commit }, shoe) {
    try {
      const { newShoe, unsavedParts } = await this.$axios.$post(
        '/upload/shoe',
        formData(shoe),
        {
          headers: { 'Content-Type': 'multipart/form-data' }
        }
      )
      commit('SET_CUR_SHOE', newShoe)
      commit('parts/SET_UNSAVED_PARTS', unsavedParts, { root: true })
      return
    } catch (err) {
      throw err
    }
  },

  async remove_shoe({ commit }, shoe) {
    try {
      await this.$axios.$post('/delete/shoe', shoe)
      commit('REMOVE_SHOE', shoe.sid)
      return
    } catch (err) {
      throw err
    }
  },

  async edit_shoe({ commit }, shoe) {
    try {
      const editedShoe = await this.$axios.$post('/edit/shoe', shoe)
      commit('EDIT_SHOE', editedShoe)
      return
    } catch (err) {
      throw err
    }
  },

  async get_shoes({ commit }) {
    try {
      const shoes = await this.$axios.$get('/get/shoes')
      commit('SET_SHOES', shoes)
      return
    } catch (err) {
      throw err
    }
  }
}
