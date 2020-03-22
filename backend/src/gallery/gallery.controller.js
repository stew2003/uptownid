const express = require('express')

const fileUpload = require('express-fileupload')

const sys = require('../utils/system')
const auth = require('../middleware/auth')

const { validate } = require('../middleware/validator')
const schemas = require('./gallery.schemas')

const galleryService = require('./gallery.service')
const spaceService = require('../spaces/space.service')

const router = express.Router()

// handle request to get the gallery
router.get('/gallery', async (req, res, next) => {
  try {
    res.send(await galleryService.get())
  } catch (err) {
    next(err)
  }
})

// handle request to add an image to the gallery
router.post(
  '/gallery',
  fileUpload({
    limits: { fileSize: 5 * 1024 * 1024 }
  }),
  validate('files', schemas.png),
  async (req, res, next) => {
    try {
      // create a new entry in the gallery
      const newEntry = await galleryService.add()

      // create the path to the image
      const path = `${sys.galleryPath}/gallery-${newEntry.gid}`

      // upload to the digital ocean psace
      await spaceService.upload(req.files.image, path)

      // set the path of the gallery entry to reflect its key on the space
      await galleryService.editPath(newEntry.gid, path)
      newEntry.path = path

      res.send(newEntry)
    } catch (err) {
      next(err)
    }
  }
)

// handle request to remove an image from the gallery
router.delete(
  '/gallery',
  auth.verifyToken,
  validate('query', schemas.delete),
  async (req, res, next) => {
    try {
      // apply deletion
      const deletedPath = await galleryService.delete(req.query.gid)
      await spaceService.delete(deletedPath)
      res.send()
    } catch (err) {
      next(err)
    }
  }
)

module.exports = router
