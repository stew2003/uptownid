export const state = () => ({
  shipping: null,
  preview: ''
})

export const mutations = {
  SET(state, { shipping, preview }) {
    state.shipping = shipping
    state.preview = preview
  }
}
