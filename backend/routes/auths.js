const express = require('express')
const auth = require('../middleware/auth')

const router = express.Router()

// used when a user logs in to verify if their token is valid
router.get('/verify', auth.verifyToken, async (req, res) => {
  res.send({ success: true })
})

module.exports = router
