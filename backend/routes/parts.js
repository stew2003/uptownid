const express = require('express')

const fileUpload = require('express-fileupload')

const auth = require('../middleware/auth')
const sys = require('../utils/system')
const Errors = require('../utils/errors')

const { validate } = require('../middleware/validator')
const schemas = require('../validation/part')

const partController = require('../queries/part')
const metaController = require('../queries/partMeta')
const spaceController = require('../spaces/space')

const router = express.Router()

// handle request to get all parts associated with shoe
router.get('/parts', async (req, res, next) => {
  try {
    const saved = await partController.getByShoe(req.query.sid, 1)
    const unsaved = await partController.getByShoe(req.query.sid, 0)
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
  validate('body', schemas.new),
  validate('files', schemas.png),
  async (req, res, next) => {
    try {
      // create the part meta with the posted information
      const newPartMeta = await metaController.new({
        ...req.body,
        pid: req.body.pid
      })

      // update the default part meta
      const newPart = await partController.edit({
        ...req.body,
        defaultPmid: newPartMeta.pmid
      })

      // create the path to the image
      const path = `${sys.shoePath}/${newPart.sid}/${newPartMeta.pid}/${newPartMeta.pmid}/${req.files.image.name}`

      // upload to the digital ocean space
      await spaceController.upload(req.files.image, path)

      // edit the path of the newly created partMeta
      await metaController.editPath(newPartMeta.pmid, path)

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
  validate('body', schemas.edit),
  async (req, res, next) => {
    try {
      // edit the part in the database and send the result.
      res.send(await partController.edit(req.body))
    } catch (err) {
      next(new Errors.InternalServerError(err.message))
    }
  }
)

module.exports = router
