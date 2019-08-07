const express = require('express')
const getters = require('../database/getters')

const router = express.Router()

// handle request to get all colors
router.get('/colors', async (req, res, next) => {
  try {
    console.log(req.session)
    const colors = await getters.getColors()
    res.send(colors)
  } catch (err) {
    next(err)
  }
})

// handle request to get all materials
router.get('/materials', async (req, res, next) => {
  try {
    const materials = await getters.getMaterials()
    res.send(materials)
  } catch (err) {
    next(err)
  }
})

module.exports = router
