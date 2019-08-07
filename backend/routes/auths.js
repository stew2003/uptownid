const express = require('express')
const fetch = require('node-fetch')
const getters = require('../database/getters')

const router = express.Router()

// handle request to authenticate frontend user with server
router.get('/login', async (req, res) => {
  try {
    const token = req.cookies['auth._token.google'].replace('Bearer ', '')
    const url = `https://www.googleapis.com/oauth2/v1/tokeninfo?access_token=${token}`
    const userInfo = await fetch(url)
    const userJson = await userInfo.json()

    if (!userJson.verified_email) {
      throw new Error('The email used to login is not a real email')
    }

    await getters.getAdmin(userJson.email)

    res.send({
      success: true,
      message: 'User is successfully authenticated with api.'
    })
  } catch (err) {
    res.send({
      success: false,
      message: err.message
    })
  }
})

module.exports = router
