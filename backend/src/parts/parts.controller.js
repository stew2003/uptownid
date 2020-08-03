const express = require('express')

const fileUpload = require('express-fileupload')

const auth = require('../middleware/auth')
const config = require('../utils/config')
const Errors = require('../utils/errors')

const { validate } = require('../middleware/validator')
const schemas = require('./parts.schemas')

const partService = require('./parts.service')
const metaService = require('../partMeta/partMeta.service')
const spaceService = require('../spaces/space.service')

const router = express.Router()

// handle request to get all parts associated with shoe
router.get('/parts', async (req, res, next) => {
  try {
    const saved = await partService.getByShoe(req.query.sid, 1)
    const unsaved = await partService.getByShoe(req.query.sid, 0)
    res.send({ saved, unsaved })
  } catch (err) {
    next(err)
  }
})

// handle request to create a new part
router.post(
  '/part',
  auth.verifyToken,
  fileUpload(),
  validate('body', schemas.create),
  validate('files', schemas.png),
  async (req, res, next) => {
    try {
      // create the part meta with the posted information
      const newPartMeta = await metaService.create({
        ...req.body,
        pid: req.body.pid
      })

      // update the default part meta
      const newPart = await partService.edit({
        ...req.body,
        defaultPmid: newPartMeta.pmid
      })

      // create the path to the image
      const path = `${config.basePaths.shoe}/${newPart.sid}/${newPartMeta.pid}/${newPartMeta.pmid}/${req.files.image.name}`

      // upload to the digital ocean space
      await spaceService.upload(req.files.image, path)

      // edit the path of the newly created partMeta
      await metaService.editPath(newPartMeta.pmid, path)

      res.send(newPart)
    } catch (err) {
      next(new Errors.InternalServerError(err.message))
    }
  }
)

// handle request to edit a part
router.put(
  '/part',
  auth.verifyToken,
  validate('body', schemas.edit),
  async (req, res, next) => {
    try {
      // edit the part in the database and send the result.
      res.send(await partService.edit(req.body))
    } catch (err) {
      next(new Errors.InternalServerError(err.message))
    }
  }
)

// handlw request to re-order the parts
router.put(
  '/parts/reorder',
  auth.verifyToken,
  validate('body', schemas.editOrder),
  async (req, res, next) => {
    try {
      const asyncStatements = []
      for (let i = 0; i < req.body.parts.length; i += 1) {
        asyncStatements.push(partService.editOrder(req.body.parts[i].pid, i))
      }
      await Promise.all(asyncStatements)
      const parts = await partService.getByShoe(req.body.sid, 1)
      res.send(parts)
    } catch (err) {
      next(new Errors.InternalServerError(err.message))
    }
  }
)

module.exports = router
