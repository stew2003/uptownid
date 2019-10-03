const express = require('express')

const fileUpload = require('express-fileupload')
const util = require('util')
const exec = util.promisify(require('child_process').exec)
const fs = require('fs').promises

const auth = require('../middleware/auth')
const { validate } = require('../middleware/validator')
const uploadSchemas = require('../validation_schemas/upload_schemas')
const editSchemas = require('../validation_schemas/edit_schemas')
const deletionSchemas = require('../validation_schemas/deletion_schemas')

const sys = require('../utils/system')
const Errors = require('../utils/errors')

const getters = require('../database/getters')
const maintenance = require('../database/maintenance')

const router = express.Router()

// handle request to get all partMeta associated with part
router.get('/partMeta', async (req, res, next) => {
  try {
    if (req.query.pid && req.query.oid) {
      const partMeta = await getters.getPartMetaByKeys(req.query)
      res.send(partMeta)
      return
    }

    if (req.query.pid) {
      const partMeta = await getters.getPartMetaByPid(req.query.pid)
      const defaultPartMeta = await getters.getDefaultPartMetaByPid(
        req.query.pid
      )
      res.send({ partMeta, defaultPartMeta })
      return
    }

    throw new Errors.InternalServerError(
      'Request did not have correct query structure'
    )
  } catch (err) {
    next(err)
  }
})

// handle request to get all the default part meta associated with a specific shoe
router.get('/partMeta/default', async (req, res, next) => {
  try {
    const defaultPartMeta = await getters.getDefaultPartMetaBySid(req.query.sid)
    res.send(defaultPartMeta)
  } catch (err) {
    next(err)
  }
})

// handle request to create a new part meta
router.post(
  '/partMeta',
  auth.verifyToken,
  fileUpload(),
  validate('body', uploadSchemas.partMeta),
  validate('files', uploadSchemas.png),
  async (req, res, next) => {
    try {
      // create the part meta with the posted information
      const newPartMeta = await maintenance.newPartMeta(req.body)

      // create the path to the image
      let imgPath = `${sys.shoePath}/${newPartMeta.sid}/${newPartMeta.pid}/${newPartMeta.pmid}`

      // make the new directory and make sure there is nothing already in it.
      await fs.mkdir(imgPath, { recursive: true, mode: 0o770 })
      await exec(`rm -rf ${imgPath}/*`)

      // update the path with the filename and write the file to the path.
      imgPath = `${imgPath}/${req.files.image.name}`
      await req.files.image.mv(imgPath)
      await maintenance.editPartMetaPath(newPartMeta.pmid, imgPath)
      newPartMeta.imgPath = imgPath

      res.send(newPartMeta)
    } catch (err) {
      next(new Errors.InternalServerError(err.message))
    }
  }
)

// handle request to edit a partMeta
router.put(
  '/partMeta',
  auth.verifyToken,
  fileUpload(),
  validate('body', editSchemas.partMeta),
  validate('files', editSchemas.png),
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

// handle request to remove an existing part meta
router.delete(
  '/partMeta',
  auth.verifyToken,
  validate('query', deletionSchemas.partMeta),
  async (req, res, next) => {
    try {
      // apply deletion
      const deletedPath = await maintenance.removePartMeta(req.query.pmid)
      await exec(`rm -rf $(dirname -- ${deletedPath})`)
      res.send()
    } catch (err) {
      next(new Errors.InternalServerError(err.message))
    }
  }
)

module.exports = router
