const express = require('express')

const router = express.Router()

const { validate } = require('../middleware/validator')
const schemas = require('../validation_schemas/save_schemas')

router.post('/save', validate('body', schemas.save), async (req, res) => {
  console.log('Helllo')
  res.send({ success: true })
})

module.exports = router
