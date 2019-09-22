const fetch = require('node-fetch')
const getters = require('../database/getters')
const maintenance = require('../database/maintenance')
const Errors = require('../utils/errors')

const verifyToken = async (req, res, next) => {
  let token
  try {
    token = req.headers.authorization.replace('Bearer ', '')
    await getters.getAdminByToken(token)
    next()
  } catch (err) {
    try {
      const url = `https://www.googleapis.com/oauth2/v1/tokeninfo?access_token=${token}`
      const userInfo = await fetch(url)
      const userJson = await userInfo.json()

      if (!userJson.verified_email) {
        throw new Error('The email used to login is not a real email')
      }

      const admin = await getters.getAdminByEmail(userJson.email)
      await maintenance.setAdminToken(admin.uid, token)
      next()
    } catch (err2) {
      next(new Errors.InternalServerError(err2.message))
    }
  }
}

module.exports = {
  verifyToken
}
