import formData from '@/plugins/FormData'

export const state = () => ({
  unsaved: [],
  saved: []
})

export const mutations = {
  SET_UNSAVED_PARTS(state, parts) {
    state.unsaved = parts
  },

  SET_SAVED_PARTS(state, parts) {
    state.saved = parts
  },

  SAVE_PART(state, newPart) {
    state.unsaved = state.unsaved.filter((part) => part.pid !== newPart.pid)
    state.saved.push(newPart)
  },

  EDIT_PART(state, editedPart) {
    for (let i = 0; i < state.saved.length; i++) {
      if (state.saved[i].pid === editedPart.pid) {
        state.saved.splice(i, 1, editedPart)
        break
      }
    }
  }
}

export const actions = {
  async add_part({ commit }, part) {
    try {
      const newPart = await this.$axios.$post('/part', formData(part))
      commit('SAVE_PART', newPart)
      return
    } catch (err) {
      throw err
    }
  },

  async edit_part({ commit, state, rootState }, part) {
    try {
      // edit part
      const editedPart = await this.$axios.$put('/part', part)
      commit('EDIT_PART', editedPart)

      // set the defaultPartMeta
      commit(
        'partMeta/SET_DEFAULT_PART_META',
        rootState.partMeta.all.find((el) => {
          return el.pmid === editedPart.defaultPmid
        }),
        {
          root: true
        }
      )
      return
    } catch (err) {
      throw err
    }
  },

  async get_parts({ commit }, sid) {
    try {
      // get the parts
      const { unsaved, saved } = await this.$axios.$get(`/parts?sid=${sid}`)
      commit('SET_UNSAVED_PARTS', unsaved)
      commit('SET_SAVED_PARTS', saved)
      return
    } catch (err) {
      throw err
    }
  },

  async reorder({ commit, rootState }, parts) {
    try {
      const orderedParts = await this.$axios.$put('/parts/reorder', {
        sid: rootState.shoes.curShoe.sid,
        parts
      })
      commit('SET_SAVED_PARTS', orderedParts)
      return
    } catch (err) {
      throw err
    }
  }
}
