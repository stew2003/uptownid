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
  async set_shoe({ dispatch, commit, state }, sid) {
    try {
      await dispatch('parts/get_parts', sid, { root: true })
      await dispatch('partMeta/get_default_meta', sid, { root: true })
      await dispatch('shadows/get_shadow', sid, { root: true })
      await dispatch('watermarks/get_watermark', sid, { root: true })
      commit(
        'SET_CUR_SHOE',
        state.all.find((shoe) => {
          return shoe.sid === sid
        })
      )
    } catch (err) {
      throw err
    }
  },

  async add_shoe({ commit }, shoe) {
    try {
      const { newShoe, unsavedParts } = await this.$axios.$post(
        '/shoe',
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

  async remove_shoe({ commit }, sid) {
    try {
      await this.$axios.$delete(`/shoe?sid=${sid}`)
      commit('REMOVE_SHOE', sid)
      return
    } catch (err) {
      throw err
    }
  },

  async edit_shoe({ commit }, shoe) {
    try {
      const editedShoe = await this.$axios.$put('/shoe', shoe)
      commit('EDIT_SHOE', editedShoe)
      return
    } catch (err) {
      throw err
    }
  },

  async edit_preview({ commit, state }, preview) {
    try {
      const editedShoe = await this.$axios.$put(
        '/shoe/preview',
        formData({ preview, sid: state.curShoe.sid }),
        {
          headers: { 'Content-Type': 'multipart/form-data' }
        }
      )

      commit('EDIT_SHOE', editedShoe)
      return
    } catch (err) {
      throw err
    }
  },

  async get_shoes({ commit }) {
    try {
      const shoes = await this.$axios.$get('/shoes')
      commit('SET_SHOES', shoes)
      return
    } catch (err) {
      throw err
    }
  },

  async get_available_shoes({ commit }) {
    try {
      const shoes = await this.$axios.$get('/shoes/available')
      commit('SET_SHOES', shoes)
      return
    } catch (err) {
      throw err
    }
  }
}
