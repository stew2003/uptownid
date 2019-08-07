export default async function({ app, redirect, error }) {
  try {
    const response = await app.$axios.$get('/auth/login')
    if (!response.success) {
      throw new Error(response.message)
    }
    redirect('/admin')
  } catch (err) {
    console.log('err')
    await app.$auth.logout()
    error({ message: err.message, statusCode: 500 })
  }
}
