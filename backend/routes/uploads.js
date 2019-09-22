const express = require('express')
const fileUpload = require('express-fileupload')
const fs = require('fs').promises
const util = require('util')
const exec = util.promisify(require('child_process').exec)
const { parse } = require('svgson')
const auth = require('../middleware/auth')
const { validate } = require('../middleware/validator')
const sys = require('../utils/system')
const Errors = require('../utils/errors')
const maintenance = require('../database/maintenance')
const schemas = require('../validation_schemas/upload_schemas')

const router = express.Router()

// use the express-fileupload middleware for these routes
router.use(fileUpload())

// use the verify token middleware for these routes
router.use(auth.verifyToken)

// handle request to add a new material
router.post(
  '/color',
  validate('body', schemas.asset),
  validate('files', schemas.icon),
  async (req, res, next) => {
    try {
      // create the new color in the db and make a preliminary path based off of the resulting UID
      const result = await maintenance.newColor(req.body)
      let iconPath = `${sys.colorIconPath}/${result.cid}`

      // make the new directory and make sure there is nothing already in it.
      await fs.mkdir(iconPath, { recursive: true, mode: 0o770 })
      await exec(`rm -rf ${iconPath}/*`)

      // update the path with filename and write the file to the path.
      iconPath = `${iconPath}/${req.files.file.name}`
      await req.files.file.mv(iconPath)
      await maintenance.editColorPath(result.cid, iconPath)
      result.iconPath = iconPath

      res.send(result)
    } catch (err) {
      next(new Errors.InternalServerError(err.message))
    }
  }
)

// handle request to add a new material
router.post(
  '/material',
  validate('body', schemas.asset),
  validate('files', schemas.icon),
  async (req, res, next) => {
    try {
      // create the new material in the db and make a preliminary path based off of the resulting UID
      const result = await maintenance.newMaterial(req.body)
      let iconPath = `${sys.materialIconPath}/${result.mid}`

      // make the new directory and make sure there is nothing already in it.
      await fs.mkdir(iconPath, { recursive: true, mode: 0o770 })
      await exec(`rm -rf ${iconPath}/*`)

      // update the path with filename and write the file to the path.
      iconPath = `${iconPath}/${req.files.file.name}`
      await req.files.file.mv(iconPath)
      await maintenance.editMaterialPath(result.mid, iconPath)
      result.iconPath = iconPath

      res.send(result)
    } catch (err) {
      next(new Errors.InternalServerError(err.message))
    }
  }
)

// handle request to create a new shoe
router.post(
  '/shoe',
  validate('body', schemas.asset),
  validate('files', schemas.svg),
  async (req, res, next) => {
    try {
      // create the new shoe in the db and make a preliminary path based off of the resulting UID
      const newShoe = await maintenance.newShoe(req.body)
      let svgPath = `${sys.shoePath}/${newShoe.sid}`

      // make the new directory and make sure there is nothing already in it.
      await fs.mkdir(svgPath, { recursive: true, mode: 0o770 })
      await exec(`rm -rf ${svgPath}/*`)

      // update the path with the filename and write the file to the path.
      svgPath = `${svgPath}/${req.files.file.name}`
      await req.files.file.mv(svgPath)
      await maintenance.editShoePath(newShoe.sid, svgPath)
      newShoe.svgPath = svgPath

      const partQueries = []
      let unsavedParts
      try {
        // read the svg file and parse it
        const file = await fs.readFile(svgPath, 'utf8')
        const parsedSvg = await parse(file)
        // if the svg is properly formatted
        if (parsedSvg.children[0].children.length > 0) {
          // loop through each of the "path" elements of the svg and push it to an partQuery array.
          for (let i = 0; i < parsedSvg.children[0].children.length; i += 1) {
            // list of part queries
            partQueries.push(
              maintenance.newPart({
                sid: newShoe.sid,
                htmlId: parsedSvg.children[0].children[i].attributes.id,
                friendlyName: parsedSvg.children[0].children[i].attributes.id,
                strictName: parsedSvg.children[0].children[i].attributes.id
                  .toLowerCase()
                  .split(' ')
                  .join('_')
              })
            )
          }
          // execute all queries concurrently
          unsavedParts = await Promise.all(partQueries)
        } else {
          throw new Error()
        }
      } catch (err) {
        // if there is an error with the svg format, delete all traces of the shoe.
        const deletedPath = await maintenance.removeShoe(newShoe.sid)
        await exec(`rm -rf $(dirname -- ${deletedPath})`)
        throw new Error('The svg file is formatted incorrectly.')
      }
      res.send({ newShoe, unsavedParts })
    } catch (err) {
      next(new Errors.InternalServerError(err.message))
    }
  }
)

// handle request to create a new part
router.post(
  '/part',
  validate('body', schemas.part),
  validate('files', schemas.png),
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

// handle request to create a new part meta
router.post(
  '/partMeta',
  validate('body', schemas.partMeta),
  validate('files', schemas.png),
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

module.exports = router
