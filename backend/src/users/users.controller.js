const express = require('express')

const auth = require('../middleware/auth')

const { validate } = require('../middleware/validator')
const schemas = require('./users.service')

const userService = require('../users/users.service')

const router = express.Router()

// handle request to get all users
router.get('/users', auth.verifyToken, async (req, res, next) => {
  try {
    res.send(await userService.get())
  } catch (err) {
    next(err)
  }
})

// handle request to delete a user by uid
router.delete(
  '/user',
  auth.verifyToken,
  validate('query', schemas.delete),
  async (req, res, next) => {
    try {
      await userService.delete(req.body.uid)
      res.send()
    } catch (err) {
      next(err)
    }
  }
)

module.exports = router
