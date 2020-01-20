const express = require('express')

const shadowController = require('../queries/shadows')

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
