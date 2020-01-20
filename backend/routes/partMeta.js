const express = require('express')

const fileUpload = require('express-fileupload')
const sys = require('../utils/system')
const auth = require('../middleware/auth')
const Errors = require('../utils/errors')

const { validate } = require('../middleware/validator')
const schemas = require('../validation/partMeta')

const spaceController = require('../spaces/space')
const metaController = require('../queries/partMeta')

const router = express.Router()

// handle request to get all partMeta associated with part
router.get('/partMeta', async (req, res, next) => {
  try {
    if (req.query.pid && req.query.oid) {
      res.send(await metaController.getByKeys(req.query))
      return
    }

    if (req.query.pid) {
      const partMeta = await metaController.getByPart(req.query.pid)
      const defaultPartMeta = await metaController.getDefault(req.query.pid)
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
    res.send(await metaController.getDefaults(req.query.sid))
  } catch (err) {
    next(err)
  }
})

// handle request to create a new part meta
router.post(
  '/partMeta',
  auth.verifyToken,
  fileUpload(),
  validate('body', schemas.new),
  validate('files', schemas.png),
  async (req, res, next) => {
    try {
      // create the part meta with the posted information
      const newPartMeta = await metaController.new(req.body)

      // create the path to the image
      const path = `${sys.shoePath}/${newPartMeta.sid}/${newPartMeta.pid}/${newPartMeta.pmid}/${req.files.image.name}`

      // upload to the digital ocean space
      await spaceController.upload(req.files.image, path)

      // set the path of the option to reflect its key on the space
      await metaController.editPath(newPartMeta.pmid, path)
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
      const editedPartMeta = await metaController.edit(req.body)

      // create the path to the image
      let path = `${sys.shoePath}/${editedPartMeta.sid}/${editedPartMeta.pid}/${editedPartMeta.pmid}`

      // if the image is already somewhere in the system
      if (req.body.image) {
        // update the img path to reflect the file's new location (the regex isolates just the name from the old file path)
        path = `${path}/${req.body.image.replace(/^.*[\\\/]/, '')}`

        // then move the file to its new location
        await spaceController.move(editedPartMeta.path, path)
      }
      // if a new files is uploaded
      else if (req.files && req.files.image) {
        // update the path with the filename and write the file to the path.
        path = `${path}/${req.files.image.name}`

        // delete the old one
        await spaceController.delete(editedPartMeta.path)

        // upload to the digital ocean space
        await spaceController.upload(req.files.image, path)
      }

      await metaController.editPath(editedPartMeta.pmid, path)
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
      const deletedPath = await metaController.delete(req.query.oid)
      await spaceController.delete(deletedPath)
      res.send()
    } catch (err) {
      next(new Errors.InternalServerError(err.message))
    }
  }
)

module.exports = router
