const express = require('express')

const fileUpload = require('express-fileupload')
const config = require('../utils/config')
const auth = require('../middleware/auth')
const Errors = require('../utils/errors')

const { validate } = require('../middleware/validator')
const schemas = require('./partMeta.schemas')

const spaceService = require('../spaces/space.service')
const metaService = require('./partMeta.service')

const router = express.Router()

// handle request to get all partMeta associated with part
router.get('/partMeta', async (req, res, next) => {
  try {
    if (req.query.pid && req.query.oid) {
      res.send(await metaService.getByKeys(req.query))
      return
    }

    if (req.query.pid) {
      const partMeta = await metaService.getByPart(req.query.pid)
      const defaultPartMeta = await metaService.getDefault(req.query.pid)
      res.send({ partMeta, defaultPartMeta })
      return
    }

    throw new Errors.InternalServerError(
      'Request did not have correct query structure'
    )
  } catch (err) {
    next(err)
  }
})

// handle request to get all the default part meta associated with a specific shoe
router.get('/partMeta/default', async (req, res, next) => {
  try {
    res.send(await metaService.getDefaults(req.query.sid))
  } catch (err) {
    next(err)
  }
})

// handle request to create a new part meta
router.post(
  '/partMeta',
  auth.verifyToken,
  fileUpload(),
  validate('body', schemas.create),
  validate('files', schemas.png),
  async (req, res, next) => {
    try {
      // create the part meta with the posted information
      const newPartMeta = await metaService.create(req.body)

      // create the path to the image
      const path = `${config.basePaths.shoe}/${newPartMeta.sid}/${newPartMeta.pid}/${newPartMeta.pmid}/${req.files.image.name}`

      // upload to the digital ocean space
      await spaceService.upload(req.files.image, path)

      // set the path of the option to reflect its key on the space
      await metaService.editPath(newPartMeta.pmid, path)
      newPartMeta.path = path

      res.send(newPartMeta)
    } catch (err) {
      next(new Errors.InternalServerError(err.message))
    }
  }
)

// handle request to edit a partMeta
router.put(
  '/partMeta',
  auth.verifyToken,
  fileUpload(),
  validate('body', schemas.edit),
  validate('files', schemas.editPng),
  async (req, res, next) => {
    try {
      const editedPartMeta = await metaService.edit(req.body)

      // create the path to the image
      let path = `${config.basePaths.shoe}/${editedPartMeta.sid}/${editedPartMeta.pid}/${editedPartMeta.pmid}`

      // if the image is already somewhere in the system
      if (req.body.image) {
        // update the img path to reflect the file's new location (the regex isolates just the name from the old file path)
        path = `${path}/${req.body.image.replace(/^.*[\\\/]/, '')}`

        // then move the file to its new location
        await spaceService.move(editedPartMeta.path, path)
      }
      // if a new files is uploaded
      else if (req.files && req.files.image) {
        // update the path with the filename and write the file to the path.
        path = `${path}/${req.files.image.name}`

        // delete the old one
        await spaceService.delete(editedPartMeta.path)

        // upload to the digital ocean space
        await spaceService.upload(req.files.image, path)
      }

      await metaService.editPath(editedPartMeta.pmid, path)
      editedPartMeta.path = path

      res.send(editedPartMeta)
    } catch (err) {
      next(new Errors.InternalServerError(err.message))
    }
  }
)

// handle request to remove an existing part meta
router.delete(
  '/partMeta',
  auth.verifyToken,
  validate('query', schemas.delete),
  async (req, res, next) => {
    try {
      // apply deletion
      const deletedPath = await metaService.delete(req.query.pmid)
      await spaceService.delete(deletedPath)
      res.send()
    } catch (err) {
      next(new Errors.InternalServerError(err.message))
    }
  }
)

module.exports = router
