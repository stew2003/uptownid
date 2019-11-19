const express = require('express')

const util = require('util')
const exec = util.promisify(require('child_process').exec)
const fs = require('fs').promises
const fileUpload = require('express-fileupload')

const { validate } = require('../middleware/validator')
const schemas = require('../validation_schemas/option_schemas')

const sys = require('../utils/system')
const auth = require('../middleware/auth')
const getters = require('../database/getters')
const maintenance = require('../database/maintenance')
const Errors = require('../utils/errors')

const router = express.Router()

// handle request to get all options
router.get('/options', async (req, res, next) => {
  try {
    // if the user is trying to get all the options associated with a part
    if (req.query.pid) {
      const options = await getters.getOptionsByPid(req.query.pid)
      res.send(options)
    } else {
      const options = await getters.getOptions()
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
  validate('body', schemas.newOption),
  validate('files', schemas.icon),
  async (req, res, next) => {
    try {
      // create the new option in the db and make a preliminary path based off of the resulting UID
      const result = await maintenance.newOption(req.body)
      let iconPath = `${sys.optionIconPath}/${result.oid}`

      // make the new directory and make sure there is nothing already in it.
      await fs.mkdir(iconPath, { recursive: true, mode: 0o770 })
      await exec(`rm -rf ${iconPath}/*`)

      // update the path with filename and write the file to the path.
      iconPath = `${iconPath}/${req.files.file.name}`
      await req.files.file.mv(iconPath)
      await maintenance.editOptionPath(result.oid, iconPath)
      result.iconPath = iconPath

      res.send(result)
    } catch (err) {
      next(new Errors.InternalServerError(err.message))
    }
  }
)

// handle request to re-order the options
router.put('/options/reorder', auth.verifyToken, async (req, res, next) => {
  try {
    const asyncStatements = []
    for (let i = 0; i < req.body.length; i += 1) {
      asyncStatements.push(maintenance.editOptionOrder(req.body[i].oid, i))
    }
    await Promise.all(asyncStatements)
    res.send()
  } catch (err) {
    next(new Errors.InternalServerError(err.message))
  }
})

// handle request to remove an existing option
router.delete(
  '/option',
  auth.verifyToken,
  validate('query', schemas.deleteOption),
  async (req, res, next) => {
    try {
      // apply deletion
      const deletedPath = await maintenance.removeOption(req.query.oid)
      await exec(`rm -rf $(dirname -- ${deletedPath})`)
      res.send()
    } catch (err) {
      next(new Errors.InternalServerError(err.message))
    }
  }
)

module.exports = router
