const express = require('express')
const getters = require('../database/getters')

const router = express.Router()

// handle request to get all colors
router.get('/colors', async (req, res, next) => {
  try {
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

// handle request to get all shoes
router.get('/shoes', async (req, res, next) => {
  try {
    const shoes = await getters.getShoes()
    res.send(shoes)
  } catch (err) {
    next(err)
  }
})

// handle request to get all parts associated with shoe
router.get('/parts', async (req, res, next) => {
  try {
    const saved = await getters.getPartsBySid(req.query.sid, 1)
    const unsaved = await getters.getPartsBySid(req.query.sid, 0)
    res.send({ saved, unsaved })
  } catch (err) {
    next(err)
  }
})
// handle request to get all partMeta associated with part
router.get('/partMeta', async (req, res, next) => {
  try {
    const partMeta = await getters.getPartMetaByPid(req.query.pid)
    const defaultPartMeta = await getters.getDefaultPartMetaByPid(req.query.pid)
    res.send({ partMeta, defaultPartMeta })
  } catch (err) {
    next(err)
  }
})

module.exports = router
