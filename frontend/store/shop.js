import formData from '@/plugins/FormData'

export const state = () => ({
  items: [],
  curShopItem: null
})

export const mutations = {
  SET_ITEMS(state, items) {
    state.items = items
  },

  SET_CUR_SHOP_ITEM(state, shoid) {
    state.curShopItem = shoid
  },

  ADD_ITEM(state, item) {
    state.items.push({
      shoid: item.shoid,
      name: item.name,
      price: item.price,
      path: item.path
    })
  },

  EDIT_ITEM(state, editedItem) {
    for (let i = 0; i < state.items.length; i++) {
      if (state.items[i].shoid === editedItem.shoid) {
        state.items.splice(i, 1, editedItem)
        break
      }
    }
  },

  REMOVE_ITEM(state, deletedShoid) {
    state.items = state.items.filter((item) => item.shoid !== deletedShoid)
  }
}

export const actions = {
  async add_item({ commit }, item) {
    try {
      const newItem = await this.$axios.$post('/store', formData(item), {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      commit('ADD_ITEM', newItem)
      return
    } catch (err) {
      throw err
    }
  },

  async edit_item({ commit }, item) {
    try {
      const editedItem = await this.$axios.$put('/shop', formData(item), {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      commit('EDIT_ITEM', editedItem)
    } catch (err) {
      throw err
    }
  },

  async remove_item({ commit }, shoid) {
    try {
      await this.$axios.$delete(`/shop/${shoid}`)
      commit('REMOVE_ITEM', shoid)
      return
    } catch (err) {
      throw err
    }
  },

  async get_shop({ commit }) {
    try {
      const shop = await this.$axios.$get('/shop')
      commit('SET_ITEMS', shop)
      return
    } catch (err) {
      throw err
    }
  }
}
