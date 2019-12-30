const express = require('express')

const { validate } = require('../middleware/validator')
const schemas = require('../validation_schemas/admin_schemas')

const auth = require('../middleware/auth')
const adminController = require('../database/admin')
const Errors = require('../utils/errors')

const router = express.Router()

// handle request to get all admins
router.get('/admins', async (req, res, next) => {
  try {
    const admins = await adminController.getAll()
    res.send(admins)
  } catch (err) {
    next(err)
  }
})

// handle request to add a new admin
router.post(
  '/admin',
  auth.verifyToken,
  validate('body', schemas.newAdmin),
  async (req, res, next) => {
    try {
      // create the new admin in the db
      const result = await adminController.new(req.body)
      res.send(result)
    } catch (err) {
      next(new Errors.InternalServerError(err.message))
    }
  }
)

// handle request to remove an existing admin
router.delete(
  '/admin',
  auth.verifyToken,
  validate('query', schemas.deleteAdmin),
  async (req, res, next) => {
    try {
      // apply deletion
      await adminController.delete(req.query.uid)
      res.send()
    } catch (err) {
      next(new Errors.InternalServerError(err.message))
    }
  }
)

module.exports = router
