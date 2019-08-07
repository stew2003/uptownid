const express = require('express')
const fileUpload = require('express-fileupload')
const fs = require('fs').promises
const util = require('util')
const exec = util.promisify(require('child_process').exec)
const maintenance = require('../database/maintenance')
const sys = require('../utils/system')
const Errors = require('../utils/errors')

const router = express.Router()

// use the express-fileupload middleware for these routes
router.use(fileUpload())

// handle request to add a new material
router.post('/color', async (req, res, next) => {
  try {
    // create the new color in the db and make a preliminary path based off of the resulting UID
    const result = await maintenance.newColor(
      req.body.strictName,
      req.body.friendlyName,
      null
    )
    let iconPath = `${sys.colorIconPath}/${result.cid}`

    // make the new directory and make sure there is nothing already in it.
    await fs.mkdir(iconPath, { recursive: true, mode: 0o770 })
    await exec(`rm -rf ${iconPath}/*`)

    // update the path with filename and write the file to the path.
    iconPath = `${iconPath}/${req.files.icon.name}`
    await req.files.icon.mv(iconPath)
    await maintenance.editColorPath(result.cid, iconPath)
    result.iconPath = iconPath

    res.send(result)
  } catch (err) {
    next(new Errors.InternalServerError(err.message))
  }
})

// handle request to add a new material
router.post('/material', async (req, res, next) => {
  try {
    // create the new shoe in the db and make a preliminary path based off of the resulting UID
    const result = await maintenance.newMaterial(
      req.body.strictName,
      req.body.friendlyName,
      null
    )
    let iconPath = `${sys.materialIconPath}/${result.mid}`

    // make the new directory and make sure there is nothing already in it.
    await fs.mkdir(iconPath, { recursive: true, mode: 0o770 })
    await exec(`rm -rf ${iconPath}/*`)

    // update the path with filename and write the file to the path.
    iconPath = `${iconPath}/${req.files.icon.name}`
    await req.files.icon.mv(iconPath)
    await maintenance.editMaterialPath(result.mid, iconPath)
    result.iconPath = iconPath

    res.send(result)
  } catch (err) {
    next(new Errors.InternalServerError(err.message))
  }
})

module.exports = router
