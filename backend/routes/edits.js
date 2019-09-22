const express = require('express')
const fs = require('fs').promises
const util = require('util')
const exec = util.promisify(require('child_process').exec)
const fileUpload = require('express-fileupload')
const auth = require('../middleware/auth')
const { validate } = require('../middleware/validator')
const schemas = require('../validation_schemas/edit_schemas')
const sys = require('../utils/system')
const Errors = require('../utils/errors')
const maintenance = require('../database/maintenance')

const router = express.Router()

// use the verify token middleware for these routes
router.use(auth.verifyToken)

// handle request to edit a shoe
router.post('/shoe', validate('body', schemas.shoe), async (req, res, next) => {
  try {
    // edit the shoe in the database
    const editedShoe = await maintenance.editShoe(req.body)
    res.send(editedShoe)
  } catch (err) {
    next(new Errors.InternalServerError(err.message))
  }
})

// handle request to edit a part
router.post('/part', validate('body', schemas.part), async (req, res, next) => {
  try {
    // edit the part in the database.
    const editedPart = await maintenance.editPart(req.body)
    res.send(editedPart)
  } catch (err) {
    next(new Errors.InternalServerError(err.message))
  }
})

// handle request to edit a partMeta
router.post(
  '/partMeta',
  fileUpload(),
  validate('body', schemas.partMeta),
  validate('files', schemas.png),
  async (req, res, next) => {
    try {
      const editedPartMeta = await maintenance.editPartMeta(req.body)

      // create the path to the image
      let imgPath = `${sys.shoePath}/${editedPartMeta.sid}/${editedPartMeta.pid}/${editedPartMeta.pmid}`
      await fs.mkdir(imgPath, { recursive: true, mode: 0o770 })

      // if a new files is uploaded
      if (req.files && req.files.image) {
        // make the new directory and make sure there is nothing already in it.
        await exec(`rm -rf ${imgPath}/*`)

        // update the path with the filename and write the file to the path.
        imgPath = `${imgPath}/${req.files.image.name}`
        await req.files.image.mv(imgPath)
      }
      // if the image is already somewhere in the system
      else if (req.body.image) {
        // eslint-disable-next-line no-useless-escape
        imgPath = `${imgPath}/${req.body.image.replace(/^.*[\\\/]/, '')}`
        // if the image has not moved anywhere
        if (imgPath !== req.body.image) {
          await fs.copyFile(req.body.image, imgPath)
        }
      }

      await maintenance.editPartMetaPath(editedPartMeta.pmid, imgPath)
      editedPartMeta.imgPath = imgPath

      res.send(editedPartMeta)
    } catch (err) {
      next(new Errors.InternalServerError(err.message))
    }
  }
)

module.exports = router
