const express = require('express')

const fileUpload = require('express-fileupload')
const util = require('util')
const exec = util.promisify(require('child_process').exec)
const fs = require('fs').promises
const { parse } = require('svgson')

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

// handle request to get all shoes
router.get('/shoes', auth.verifyToken, async (req, res, next) => {
  try {
    const shoes = await getters.getShoes()
    res.send(shoes)
  } catch (err) {
    next(err)
  }
})

// handle request to get all available shoes
router.get('/shoes/available', async (req, res, next) => {
  try {
    // get only shoes with the isReady flag set to true
    const shoes = await getters.getAvailableShoes()
    res.send(shoes)
  } catch (err) {
    next(err)
  }
})

// handle request to create a new shoe
router.post(
  '/shoe',
  auth.verifyToken,
  fileUpload(),
  validate('body', uploadSchemas.asset),
  validate('files', uploadSchemas.svg),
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

// handle request to edit a shoe
router.put(
  '/shoe',
  auth.verifyToken,
  validate('body', editSchemas.shoe),
  async (req, res, next) => {
    try {
      // edit the shoe in the database
      const editedShoe = await maintenance.editShoe(req.body)
      res.send(editedShoe)
    } catch (err) {
      next(new Errors.InternalServerError(err.message))
    }
  }
)

// handle request to remove an existing shoe
router.delete(
  '/shoe',
  validate('query', deletionSchemas.shoe),
  async (req, res, next) => {
    try {
      // apply deletion to database
      const deletedPath = await maintenance.removeShoe(req.query.sid)
      await exec(`rm -rf $(dirname -- ${deletedPath})`)
      res.send()
    } catch (err) {
      next(new Errors.InternalServerError(err.message))
    }
  }
)

module.exports = router
