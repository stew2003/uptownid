const express = require('express')

const { validate } = require('../middleware/validator')
const schemas = require('./admins.schemas')

const auth = require('../middleware/auth')
const adminService = require('./admins.service')
const Errors = require('../utils/errors')

const router = express.Router()

// handle request to get all admins
router.get('/admins', async (req, res, next) => {
  try {
    res.send(await adminService.getAll())
  } catch (err) {
    next(err)
  }
})

// handle request to add a new admin
router.post(
  '/admin',
  auth.verifyToken,
  validate('body', schemas.create),
  async (req, res, next) => {
    try {
      // create the new admin in the db
      res.send(await adminService.create(req.body))
    } catch (err) {
      next(new Errors.InternalServerError(err.message))
    }
  }
)

// handle request to remove an existing admin
router.delete(
  '/admin',
  auth.verifyToken,
  validate('query', schemas.delete),
  async (req, res, next) => {
    try {
      // apply deletion
      await adminService.delete(req.query.uid)
      res.send()
    } catch (err) {
      next(new Errors.InternalServerError(err.message))
    }
  }
)

module.exports = router
