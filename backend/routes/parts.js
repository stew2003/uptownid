const express = require('express')

const fileUpload = require('express-fileupload')
const util = require('util')
const exec = util.promisify(require('child_process').exec)
const fs = require('fs').promises

const auth = require('../middleware/auth')
const { validate } = require('../middleware/validator')
const uploadSchemas = require('../validation_schemas/upload_schemas')
const editSchemas = require('../validation_schemas/edit_schemas')

const sys = require('../utils/system')
const Errors = require('../utils/errors')

const getters = require('../database/getters')
const maintenance = require('../database/maintenance')

const router = express.Router()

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

// handle request to create a new part
router.post(
  '/part',
  auth.verifyToken,
  fileUpload(),
  validate('body', uploadSchemas.part),
  validate('files', uploadSchemas.png),
  async (req, res, next) => {
    try {
      // create the part meta with the posted information
      const newPartMeta = await maintenance.newPartMeta({
        ...req.body,
        pid: req.body.pid
      })

      // update the default part meta
      const newPart = await maintenance.editPart({
        ...req.body,
        defaultPmid: newPartMeta.pmid
      })

      // create the path to the image
      let imgPath = `${sys.shoePath}/${newPart.sid}/${newPartMeta.pid}/${newPartMeta.pmid}`

      // make the new directory and make sure there is nothing already in it.
      await fs.mkdir(imgPath, { recursive: true, mode: 0o770 })
      await exec(`rm -rf ${imgPath}/*`)

      // update the path with the filename and write the file to the path.
      imgPath = `${imgPath}/${req.files.image.name}`

      await req.files.image.mv(imgPath)
      await maintenance.editPartMetaPath(newPartMeta.pmid, imgPath)

      res.send(newPart)
    } catch (err) {
      next(new Errors.InternalServerError(err.message))
    }
  }
)

// handle request to edit a part
router.put(
  '/part',
  auth.verifyToken,
  validate('body', editSchemas.part),
  async (req, res, next) => {
    try {
      // edit the part in the database.
      const editedPart = await maintenance.editPart(req.body)
      res.send(editedPart)
    } catch (err) {
      next(new Errors.InternalServerError(err.message))
    }
  }
)

module.exports = router
