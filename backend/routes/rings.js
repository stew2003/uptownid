const express = require('express')

const auth = require('../middleware/auth')

const { validate } = require('../middleware/validator')
const schemas = require('../validation/ring')

const ringController = require('../queries/ring')

const router = express.Router()

// handle request to get all options
router.get('/rings', async (req, res, next) => {
  try {
    res.send(await ringController.getAll())
  } catch (err) {
    next(err)
  }
})

// handle request to create new ring
router.post(
  '/ring',
  auth.verifyToken,
  validate('body', schemas.new),
  async (req, res, next) => {
    try {
      res.send(await ringController.new(req.body))
    } catch (err) {
      next(err)
    }
  }
)

// handle request to edit a ring
router.put(
  '/ring',
  auth.verifyToken,
  validate('body', schemas.edit),
  async (req, res, next) => {
    try {
      res.send(await ringController.edit(req.body))
    } catch (err) {
      next(err)
    }
  }
)

// handle request to delete a ring
router.delete(
  '/ring',
  auth.verifyToken,
  validate('query', schemas.delete),
  async (req, res, next) => {
    try {
      await ringController.delete(req.query.rid)
      res.send()
    } catch (err) {
      next(err)
    }
  }
)
module.exports = router
