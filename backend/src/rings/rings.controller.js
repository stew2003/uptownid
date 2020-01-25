const express = require('express')

const auth = require('../middleware/auth')

const { validate } = require('../middleware/validator')
const ringSchemas = require('./rings.schemas')

const ringService = require('./rings.service')

const router = express.Router()

// handle request to get all options
router.get('/rings', async (req, res, next) => {
  try {
    res.send(await ringService.getAll())
  } catch (err) {
    next(err)
  }
})

// handle request to create new ring
router.post(
  '/ring',
  auth.verifyToken,
  validate('body', ringSchemas.create),
  async (req, res, next) => {
    try {
      res.send(await ringService.create(req.body))
    } catch (err) {
      next(err)
    }
  }
)

// handle request to edit a ring
router.put(
  '/ring',
  auth.verifyToken,
  validate('body', ringSchemas.edit),
  async (req, res, next) => {
    try {
      res.send(await ringService.edit(req.body))
    } catch (err) {
      next(err)
    }
  }
)

// handle request to delete a ring
router.delete(
  '/ring',
  auth.verifyToken,
  validate('query', ringSchemas.delete),
  async (req, res, next) => {
    try {
      await ringService.delete(req.query.rid)
      res.send()
    } catch (err) {
      next(err)
    }
  }
)
module.exports = router
