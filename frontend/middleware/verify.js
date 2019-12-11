export default async function({ app, error }) {
  try {
    console.log(app.$axios)
    await app.$axios.$get('/verify')
    return
  } catch (err) {
    await app.$auth.logout()
    error({ message: err.response.data.message, statusCode: 500 })
  }
}
