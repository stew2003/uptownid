const express = require('express')
const auth = require('../middleware/auth')

const router = express.Router()
router.use(auth.verifyToken)

router.get('/verify', async (req, res) => {
  res.send({ success: true })
})

module.exports = router
