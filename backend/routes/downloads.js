const express = require('express')

const router = express.Router()

const { validate } = require('../middleware/validator')
const schemas = require('../validation_schemas/download_schemas')

router.post(
  '/download',
  validate('body', schemas.download),
  async (req, res) => {
    res.send({ success: true })
  }
)

module.exports = router
