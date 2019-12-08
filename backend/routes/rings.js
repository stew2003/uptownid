const express = require('express')

const { validate } = require('../middleware/validator')
const schemas = require('../validation_schemas/ring_schemas')

const auth = require('../middleware/auth')
const ringController = require('../database/ring')
const Errors = require('../utils/errors')

const router = express.Router()

// handle request to get all options
router.get('/rings', async (req, res, next) => {
  try {
    const rings = await ringController.getAll()
    res.send(rings)
  } catch (err) {
    next(err)
  }
})

// handle request to create new ring
router.post(
  '/ring',
  auth.verifyToken,
  validate('body', schemas.newRing),
  async (req, res, next) => {
    try {
      const newRing = await ringController.new(req.body)
      res.send(newRing)
    } catch (err) {
      next(err)
    }
  }
)

// handle request to edit a ring
router.put(
  '/ring',
  auth.verifyToken,
  validate('body', schemas.editRing),
  async (req, res, next) => {
    try {
      const editedRing = await ringController.edit(req.body)
      res.send(editedRing)
    } catch (err) {
      next(err)
    }
  }
)

// handle request to edit the order of the rings
router.put(
  '/rings/redorder',
  auth.verifyToken,
  validate('body', schemas.editRingOrder),
  async (req, res, next) => {
    try {
      const asyncStatements = []
      for (let i = 0; i < req.body.length; i += 1) {
        asyncStatements.push(ringController.editOrder(req.body[i].rid, i))
      }
      await Promise.all(asyncStatements)
      res.send()
    } catch (err) {
      next(new Errors.InternalServerError(err.message))
    }
  }
)

// handle request to delete a ring
router.delete(
  '/ring',
  auth.verifyToken,
  validate('query', schemas.deleteRing),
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
