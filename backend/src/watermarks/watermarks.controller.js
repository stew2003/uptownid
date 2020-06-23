const express = require('express')

const fileUpload = require('express-fileupload')
const config = require('../utils/config')
const auth = require('../middleware/auth')
const Errors = require('../utils/errors')

const { validate } = require('../middleware/validator')
const schemas = require('./watermarks.schemas')

const watermarkService = require('./watermarks.services')
const spaceService = require('../spaces/space.service')

const router = express.Router()

// handle request to get watermark associated with a shoe or a specific wmid
router.get('/watermark', async (req, res, next) => {
  try {
    if (req.query.sid) {
      res.send(await watermarkService.getByShoe(req.query.sid))
      return
    }

    if (req.query.wmid) {
      res.send(await watermarkService.get(req.query.wmid))
      return
    }

    throw new Errors.InternalServerError(
      'The request did not have correct query structure'
    )
  } catch (err) {
    next(err)
  }
})

// handle a request to get all of the watermarks
router.get('/watermarks', async (req, res, next) => {
  try {
    res.send(await watermarkService.getAll())
  } catch (err) {
    next(err)
  }
})

// handle request to create a new watermark
router.post(
  '/watermark',
  auth.verifyToken,
  fileUpload(),
  validate('body', schemas.create),
  validate('files', schemas.png),
  async (req, res, next) => {
    try {
      // create the watermark with the posted information
      const newWatermark = await watermarkService.create(req.body)

      // create the path to the image
      const path = `${config.basePaths.shoe}/${newWatermark.sid}/${config.basePaths.watermark}/${newWatermark.wmid}/${req.files.image.name}`

      // upload to the digital ocean space
      await spaceService.upload(req.files.image, path)

      // set the path of the watermark to reflect its key on the space
      await watermarkService.editPath(newWatermark.wmid, path)
      newWatermark.path = path

      res.send(newWatermark)
    } catch (err) {
      next(err)
    }
  }
)

// handle request to edit a watermark
router.put(
  '/watermark',
  auth.verifyToken,
  fileUpload(),
  validate('body', schemas.edit),
  validate('files', schemas.editPng),
  async (req, res, next) => {
    try {
      // edit the watermark in the database with the posted information
      const editedWatermark = await watermarkService.edit(req.body)

      // if a new file was uploaded
      if (req.files && req.files.image) {
        // create path to the new watermark
        const path = `${config.basePaths.shoe}/${editedWatermark.sid}/${config.basePaths.watermark}/${editedWatermark.wmid}/${req.files.image.name}`

        // delete the old watermark if it existed
        if (editedWatermark.path) {
          await spaceService.delete(editedWatermark.path)
        }

        // upload the new watermark to the DO space
        await spaceService.upload(req.files.image, path)

        // change the path in the database to reflect the changes
        await watermarkService.editPath(editedWatermark.wmid, path)
        editedWatermark.path = path
      }

      res.send(editedWatermark)
    } catch (err) {
      next(new Errors.InternalServerError(err.message))
    }
  }
)

// cannot delete a watermark only edit it

module.exports = router
