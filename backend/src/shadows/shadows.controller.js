const express = require('express')

const fileUpload = require('express-fileupload')
const config = require('../utils/config')
const auth = require('../middleware/auth')
const Errors = require('../utils/errors')

const { validate } = require('../middleware/validator')
const schemas = require('./shadows.schemas')

const shadowService = require('./shadows.services')
const spaceService = require('../spaces/space.service')

const router = express.Router()

// handle request to get shadow associated with a shoe or a specific shid
router.get('/shadow', async (req, res, next) => {
  try {
    if (req.query.sid) {
      res.send(await shadowService.getByShoe(req.query.sid))
      return
    }

    if (req.query.shid) {
      res.send(await shadowService.get(req.query.shid))
      return
    }

    throw new Errors.InternalServerError(
      'The request did not have correct query structure'
    )
  } catch (err) {
    next(err)
  }
})

// handle a request to get all of the shadows
router.get('/shadows', async (req, res, next) => {
  try {
    res.send(await shadowService.getAll())
  } catch (err) {
    next(err)
  }
})

// handle request to create a new shadow
router.post(
  '/shadow',
  auth.verifyToken,
  fileUpload(),
  validate('body', schemas.create),
  validate('files', schemas.png),
  async (req, res, next) => {
    try {
      // create the shadow with the posted information
      const newShadow = await shadowService.create(req.body)

      // create the path to the image
      const path = `${config.basePaths.shoe}/${newShadow.sid}/${config.basePaths.shadow}/${newShadow.shid}/${req.files.image.name}`

      // upload to the digital ocean space
      await spaceService.upload(req.files.image, path)

      // set the path of the shadow to reflect its key on the space
      await shadowService.editPath(newShadow.shid, path)
      newShadow.path = path

      res.send(newShadow)
    } catch (err) {
      next(err)
    }
  }
)

// handle request to edit a shadow
router.put(
  '/shadow',
  auth.verifyToken,
  fileUpload(),
  validate('body', schemas.edit),
  validate('files', schemas.editPng),
  async (req, res, next) => {
    try {
      // edit the shadow in the database with the posted information
      const editedShadow = await shadowService.edit(req.body)

      // if a new file was uploaded
      if (req.files && req.files.image) {
        // create path to the new shadow
        const path = `${config.basePaths.shoe}/${editedShadow.sid}/${config.basePaths.shadow}/${editedShadow.shid}/${req.files.image.name}`

        // delete the old shadow if it existed
        if (editedShadow.path) {
          await spaceService.delete(editedShadow.path)
        }

        // upload the new shadow to the DO space
        await spaceService.upload(req.files.image, path)

        // change the path in the database to reflect the changes
        await shadowService.editPath(editedShadow.shid, path)
        editedShadow.path = path
      }

      res.send(editedShadow)
    } catch (err) {
      next(new Errors.InternalServerError(err.message))
    }
  }
)

// cannot delete a shadow only edit it

module.exports = router
