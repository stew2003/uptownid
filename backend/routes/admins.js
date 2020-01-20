const express = require('express')

const { validate } = require('../middleware/validator')
const schemas = require('../validation/admin')

const auth = require('../middleware/auth')
const adminController = require('../queries/admin')
const Errors = require('../utils/errors')

const router = express.Router()

// handle request to get all admins
router.get('/admins', async (req, res, next) => {
  try {
    res.send(await adminController.getAll())
  } catch (err) {
    next(err)
  }
})

// handle request to add a new admin
router.post(
  '/admin',
  auth.verifyToken,
  validate('body', schemas.new),
  async (req, res, next) => {
    try {
      // create the new admin in the db
      res.send(await adminController.new(req.body))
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
      await adminController.delete(req.query.uid)
      res.send()
    } catch (err) {
      next(new Errors.InternalServerError(err.message))
    }
  }
)

module.exports = router
