const express = require('express')
const auth = require('../middleware/auth')

const router = express.Router()

router.get('/verify', auth.verifyToken, async (req, res) => {
  res.send({ success: true })
})

module.exports = router
