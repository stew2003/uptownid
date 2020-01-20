const express = require('express')

const fileUpload = require('express-fileupload')
const sys = require('../utils/system')
const auth = require('../middleware/auth')
const Errors = require('../utils/errors')

const { validate } = require('../middleware/validator')
const schemas = require('../validation/option')

const spaceController = require('../spaces/space')
const optionController = require('../queries/option')

const router = express.Router()

// handle request to get all options
router.get('/options', async (req, res, next) => {
  try {
    // if the user is trying to get all the options associated with a part
    if (req.query.pid) {
      const options = await optionController.getByPart(req.query.pid)
      res.send(options)
    } else {
      const options = await optionController.getAll()
      res.send(options)
    }
  } catch (err) {
    next(err)
  }
})

// handle request to add a new option
router.post(
  '/option',
  auth.verifyToken,
  fileUpload(),
  validate('body', schemas.new),
  validate('files', schemas.icon),
  async (req, res, next) => {
    try {
      // create the new option in the db and make a preliminary path based off of the resulting UID
      const newOption = await optionController.new(req.body)

      // set the path of the new icon
      const path = `${sys.optionIconPath}/${newOption.rid}/${newOption.oid}/${req.files.file.name}`

      // upload to the digital ocean space
      await spaceController.upload(req.files.file, path)

      // set the path of the option to reflect its key on the space
      await optionController.editPath(newOption.oid, path)
      newOption.path = path

      res.send(newOption)
    } catch (err) {
      next(new Errors.InternalServerError(err.message))
    }
  }
)

// handle request to edit a specific action
router.put(
  '/option',
  auth.verifyToken,
  fileUpload(),
  validate('body', schemas.edit),
  validate('files', schemas.editIcon),
  async (req, res, next) => {
    try {
      // edit the option in the db
      const editedOption = await optionController.edit(req.body)

      // create the path to the image
      let path = `${sys.optionIconPath}/${editedOption.rid}/${editedOption.oid}`

      // if the image is already somewhere in the system
      if (req.body.file) {
        // update the icon path to reflect the file's new location (the regex isolates just the name from the old file path)
        path = `${path}/${req.body.file.replace(/^.*[\\\/]/, '')}`

        // then move the file to its new location
        await spaceController.move(editedOption.path, path)
      }

      // if a new files is uploaded
      else if (req.files && req.files.file) {
        // update the path with the filename and write the file to the path.
        path = `${path}/${req.files.file.name}`

        // delete the old one
        await spaceController.delete(editedOption.path)

        // upload to the digital ocean space
        await spaceController.upload(req.files.file, path)
      }

      await optionController.editPath(editedOption.oid, path)
      editedOption.path = path

      res.send(editedOption)
    } catch (err) {
      next(new Errors.InternalServerError(err.message))
    }
  }
)

// handle request to re-order the options
router.put(
  '/options/reorder',
  auth.verifyToken,
  validate('body', schemas.editOption),
  async (req, res, next) => {
    try {
      const asyncStatements = []
      for (let i = 0; i < req.body.length; i += 1) {
        asyncStatements.push(optionController.editOrder(req.body[i].oid, i))
      }
      await Promise.all(asyncStatements)
      const options = await optionController.getAll()
      res.send(options)
    } catch (err) {
      next(new Errors.InternalServerError(err.message))
    }
  }
)

// handle request to remove an existing option
router.delete(
  '/option',
  auth.verifyToken,
  validate('query', schemas.delete),
  async (req, res, next) => {
    try {
      // apply deletion
      const deletedPath = await optionController.delete(req.query.oid)
      await spaceController.delete(deletedPath)
      res.send()
    } catch (err) {
      next(new Errors.InternalServerError(err.message))
    }
  }
)

module.exports = router
