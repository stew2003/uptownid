const fetch = require('node-fetch')
const adminController = require('../database/admin')
const Errors = require('../utils/errors')

// verify the authentication token sent in the header
const verifyToken = async (req, res, next) => {
  let token
  try {
    // isolate the token
    token = req.headers.authorization.replace('Bearer ', '')

    // try and find an admin who has logged in with this token before
    await adminController.getByToken(token)
    next()
  } catch (err) {
    // if no admin was found
    try {
      // authenticate the token
      const url = `https://www.googleapis.com/oauth2/v1/tokeninfo?access_token=${token}`
      const userInfo = await fetch(url)
      const userJson = await userInfo.json()

      // if the email is not real throw an error
      if (!userJson.verified_email) {
        throw new Error('The email used to login is not a real email')
      }

      // check if the email is in the system
      const uid = await adminController.getByEmail(userJson.email)

      // update that admin's token to this one
      await adminController.setToken(uid, token)
      next()
    } catch (err2) {
      console.log(err2)
      next(new Errors.InternalServerError(err2.message))
    }
  }
}

module.exports = {
  verifyToken
}
