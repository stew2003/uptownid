const express = require('express')

const util = require('util')
const exec = util.promisify(require('child_process').exec)
const fs = require('fs').promises
const fileUpload = require('express-fileupload')

const { validate } = require('../middleware/validator')
const schemas = require('../validation_schemas/option_schemas')

const sys = require('../utils/system')
const auth = require('../middleware/auth')
const shadowController = require('../database/shadows')
const Errors = require('../utils/errors')

const router = express.Router()

// handle a request to get all of the shadows
router.get('/shadows', async (req, res, next) => {
  try {
    res.send(await shadowController.getAll())
  } catch (err) {
    next(err)
  }
})

module.exports = router
