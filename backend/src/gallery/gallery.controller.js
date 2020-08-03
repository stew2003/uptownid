const express = require('express')

const sys = require('../utils/system')
const auth = require('../middleware/auth')

const { validate } = require('../middleware/validator')
const schemas = require('./gallery.schemas')

const galleryService = require('./gallery.service')
const userService = require('../users/users.service')
const spaceService = require('../spaces/space.service')

const router = express.Router()

// handle request to get the gallery
router.get('/gallery', async (req, res, next) => {
  try {
    const limit = (req.query.page || 1) * 100
    res.send(await galleryService.get(limit))
  } catch (err) {
    next(err)
  }
})

// handle request to get admin gallery
router.get('/admin/gallery', auth.verifyToken, async (req, res, next) => {
  try {
    const limit = (req.query.page || 1) * 100
    res.send(await galleryService.getAdmin(limit))
  } catch (err) {
    next(err)
  }
})

// handle request to add an image to the gallery
router.post(
  '/gallery',
  validate('body', schemas.create),
  async (req, res, next) => {
    try {
      const { image, dataUrl } = await galleryService.createImage(req.body)

      // create a new user if a user with the email doesn't already exist
      const newUser = await userService.add({
        name: req.body.userName,
        email: req.body.userEmail
      })

      // create a new entry in the gallery
      const newEntry = await galleryService.add({
        uid: newUser.uid,
        name: req.body.designName
      })

      // create the path to the image
      const path = `${config.basePaths.gallery}/gallery-${newEntry.gid}`

      // upload to the digital ocean psace
      await spaceService.upload({ data: image }, path)

      // set the path of the gallery entry to reflect its key on the space
      await galleryService.editPath(newEntry.gid, path)
      newEntry.path = path

      res.send(dataUrl)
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
