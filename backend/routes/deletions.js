const express = require('express')
const util = require('util')
const exec = util.promisify(require('child_process').exec)
const { validate } = require('../middleware/validator')
const schemas = require('../validation_schemas/deletion_schemas')
const maintenance = require('../database/maintenance')
const auth = require('../middleware/auth')
const Errors = require('../utils/errors')

const router = express.Router()
router.use(auth.verifyToken)

// handle request to remove an existing material
router.post(
  '/color',
  validate('body', schemas.color),
  async (req, res, next) => {
    try {
      // apply deletion
      const deletedPath = await maintenance.removeColor(req.body.cid)
      await exec(`rm -rf $(dirname -- ${deletedPath})`)
      res.send()
    } catch (err) {
      next(new Errors.InternalServerError(err.message))
    }
  }
)

// handle request to remove an existing material
router.post(
  '/material',
  validate('body', schemas.material),
  async (req, res, next) => {
    try {
      // apply deletion
      const deletedPath = await maintenance.removeMaterial(req.body.mid)
      await exec(`rm -rf $(dirname -- ${deletedPath})`)
      res.send()
    } catch (err) {
      next(new Errors.InternalServerError(err.message))
    }
  }
)

// handle request to remove an existing shoe
router.post('/shoe', validate('body', schemas.shoe), async (req, res, next) => {
  try {
    // apply deletion to database
    const deletedPath = await maintenance.removeShoe(req.body.sid)
    await exec(`rm -rf $(dirname -- ${deletedPath})`)
    res.send()
  } catch (err) {
    next(new Errors.InternalServerError(err.message))
  }
})

// handle request to remove an existing part meta
router.post(
  '/partMeta',
  validate('body', schemas.partMeta),
  async (req, res, next) => {
    try {
      // apply deletion
      const deletedPath = await maintenance.removePartMeta(req.body.pmid)
      await exec(`rm -rf $(dirname -- ${deletedPath})`)
      res.send()
    } catch (err) {
      next(new Errors.InternalServerError(err.message))
    }
  }
)

module.exports = router
