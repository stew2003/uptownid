const globalStates = {
  ADD_SHOE: 'addShoe',
  ADD_PART: 'addPart'
}

export const state = () => ({
  all: [],
  states: globalStates,
  curState: globalStates.ADD_SHOE,
  curShoe: null
})

export const mutations = {
  SET_SHOES(state, shoes) {
    state.all = shoes
  },

  SET_CUR_SHOE(state, shoe) {
    state.curShoe = shoe
  },

  REMOVE_SHOE(state, deletedSid) {
    state.all = state.all.filter((shoe) => shoe.sid !== deletedSid)
  },

  SAVE_PART(state, savedPart) {
    state.curShoe.unsavedParts = state.curShoe.unsavedParts.filter(
      (part) => part.partId !== savedPart.partId
    )
    state.cur_shoe.saved_parts.push(savedPart)
  },

  SET_STATE(state, newState) {
    state.curState = newState
  }
}

export const actions = {
  async add_shoe({ commit }, shoe) {
    try {
      const formData = new FormData()
      formData.append('strictName', shoe.strictName)
      formData.append('friendlyName', shoe.friendlyName)
      formData.append('shoeSvg', shoe.file)
      const newShoe = await this.$axios.$post('/upload/shoe', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      commit('SET_CUR_SHOE', newShoe)
    } catch (err) {
      throw err
    }
  },

  async remove_shoe({ commit }, shoe) {
    try {
      await this.$axios.$post('/delete/shoe', shoe)
      commit('REMOVE_SHOE', shoe.sid)
    } catch (err) {
      throw err
    }
  },

  async get_shoes({ commit }) {
    try {
      const shoes = await this.$axios.$get('/get/shoes')
      commit('SET_SHOES', shoes)
    } catch (err) {
      throw err
    }
  },

  async add_part({ commit }, part) {
    try {
      const formData = new FormData()
      formData.append('shoeId', part.shoeId)
      formData.append('partId', part.partId)
      formData.append('strictName', part.strictName)
      formData.append('friendlyName', part.friendlyName)
      formData.append('defaultColor', part.defaultColor)
      formData.append('defaultMaterial', part.defaultMaterial)
      formData.append('defaultX', part.defaultX)
      formData.append('defaultY', part.defaultY)
      formData.append('defaultWidth', part.defaultWidth)
      formData.append('defaultPrice', part.defaultPrice)
      formData.append('defaultImg', part.defaultImg)
      const newPart = await this.$axios.$post('upload/part', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      commit('SAVE_PART', newPart)
    } catch (err) {
      throw err
    }
  }
}
