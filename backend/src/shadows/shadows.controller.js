const express = require('express')

const shadowService = require('./shadows.services')

const router = express.Router()

// handle a request to get all of the shadows
router.get('/shadows', async (req, res, next) => {
  try {
    res.send(await shadowService.getAll())
  } catch (err) {
    next(err)
  }
})

module.exports = router
