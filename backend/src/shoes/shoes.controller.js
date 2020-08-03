const express = require('express')

const fileUpload = require('express-fileupload')
const { parse } = require('svgson')

const auth = require('../middleware/auth')
const config = require('../utils/config')
const Errors = require('../utils/errors')

const { validate } = require('../middleware/validator')
const schemas = require('./shoes.schemas')

const shoeService = require('./shoes.service')
const partService = require('../parts/parts.service')
const spaceService = require('../spaces/space.service')
const shoesService = require('./shoes.service')

const router = express.Router()

// handle request to get all shoes
router.get('/shoes', auth.verifyToken, async (req, res, next) => {
  try {
    res.send(await shoeService.getAll())
  } catch (err) {
    next(err)
  }
})

// hanlde request to get a shoe's stock
router.get('/shoe/:sid/stock', async (req, res, next) => {
  try {
    res.send({ stock: await shoesService.getStock(req.params.sid) })
  } catch (err) {
    next(err)
  }
})

// handle request to get all available shoes
router.get('/shoes/available', async (req, res, next) => {
  try {
    res.send(await shoeService.getAvailable())
  } catch (err) {
    next(err)
  }
})

// handle request to create a new shoe
router.post(
  '/shoe',
  auth.verifyToken,
  fileUpload(),
  validate('body', schemas.create),
  validate('files', schemas.svg),
  async (req, res, next) => {
    try {
      // create the new shoe in the db and make a preliminary path based off of the resulting sid
      const newShoe = await shoeService.create(req.body)
      const path = `${config.basePaths.shoe}/${newShoe.sid}/${req.files.file.name}`

      // upload to the digital ocean space
      await spaceService.upload(req.files.file, path)

      // edit the path of the newly created shoe
      await shoeService.editPath(newShoe.sid, path)
      newShoe.path = path

      const partQueries = []
      let unsavedParts
      try {
        // read the svg file and parse it
        const parsedSvg = await parse(req.files.file.data.toString('utf8'))

        // if the svg is properly formatted
        if (parsedSvg.children[0].children.length > 0) {
          // loop through each of the "path" elements of the svg and push it to an partQuery array.
          for (let i = 0; i < parsedSvg.children[0].children.length; i += 1) {
            // list of part queries
            partQueries.push(
              partService.create({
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
          throw new Error('The svg file is formatted incorrectly.')
        }
      } catch (err) {
        // if there is an error with the svg format, delete all traces of the shoe.
        const deletedPath = await shoeService.delete(newShoe.sid)
        await spaceService.delete(deletedPath)

        throw new Error(err.message)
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
  validate('body', schemas.edit),
  async (req, res, next) => {
    try {
      // edit the shoe in the database
      res.send(await shoeService.edit(req.body))
    } catch (err) {
      next(new Errors.InternalServerError(err.message))
    }
  }
)

// handle request to remove an existing shoe
router.delete(
  '/shoe',
  validate('query', schemas.delete),
  async (req, res, next) => {
    try {
      // apply deletion to database
      const deletedPath = await shoeService.delete(req.query.sid)

      // apply deletion to the digital ocean space
      await spaceService.delete(deletedPath)
      res.send()
    } catch (err) {
      next(new Errors.InternalServerError(err.message))
    }
  }
)

module.exports = router
