export const state = () => ({
  showing: false,
  message: '',
  color: ''
})

export const mutations = {
  HIDE(state) {
    state.showing = false
  },

  SHOW(state, snackbar) {
    state.message = snackbar.message
    state.color = snackbar.color
    state.showing = true
  }
}
