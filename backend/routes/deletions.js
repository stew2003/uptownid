const express = require('express')
const util = require('util')
const exec = util.promisify(require('child_process').exec)
const maintenance = require('../database/maintenance')
const Errors = require('../utils/errors')

const router = express.Router()

router.post('/color', async (req, res, next) => {
  try {
    // apply deletion
    const deletedPath = await maintenance.removeColor(req.body.cid)
    await exec(`rm -rf $(dirname -- ${deletedPath})`)
    res.send()
  } catch (err) {
    next(new Errors.InternalServerError(err.message))
  }
})

// handle request to remove an existing material
router.post('/material', async (req, res, next) => {
  try {
    // apply deletion
    const deletedPath = await maintenance.removeMaterial(req.body.mid)
    await exec(`rm -rf $(dirname -- ${deletedPath})`)
    res.send()
  } catch (err) {
    next(new Errors.InternalServerError(err.message))
  }
})

module.exports = router
