const express = require('express')

const fileUpload = require('express-fileupload')

const auth = require('../middleware/auth')
const sys = require('../utils/system')

const { validate } = require('../middleware/validator')
const schemas = require('./shop.schemas')

const shopService = require('./shop.service')
const spaceService = require('../spaces/space.service')

const router = express.Router()

// handle request to get the shop
router.get('/shop', async (req, res, next) => {
  try {
    res.send(await shopService.getAll())
  } catch (err) {
    next(err)
  }
})

// handle request to create a new shop item
router.post(
  '/shop',
  auth.verifyToken,
  fileUpload(),
  validate('body', schemas.create),
  validate('files', schemas.png),
  async (req, res, next) => {
    try {
      console.log("I'm working on it.")

      // create the new shop item
      const newShopItem = await shopService.create(req.body)
      const path = `${sys.shopPath}/${newShopItem.shoid}/${req.files.image.name}`

      // upload to the digital ocean space
      await spaceService.upload(req.files.image, path)

      // edit the path of the newly created shop item
      await shopService.editPath(newShopItem.shoid, path)
      newShopItem.path = path

      res.send(newShopItem)
    } catch (err) {
      next(err)
    }
  }
)

// handle request to edit the shop item
router.put(
  '/shop',
  auth.verifyToken,
  fileUpload(),
  validate('body', schemas.edit, schemas.editPng),
  async (req, res, next) => {
    try {
      // edit the shop item in the database
      const editedShopItem = await shopService.edit(req.body)

      // if a new file was uploaded
      if (req.files && req.files.image) {
        // create path to the new shop item
        const path = `${sys.shopPath}/${editedShopItem.shoid}/${req.files.image.name}`

        // delete the old shop item path if it existed
        if (editedShopItem.path) {
          await spaceService.delete(editedShopItem.path)
        }

        // upload the new shop item to the DO space
        await spaceService.upload(req.files.image, path)

        // change the path in the database to reflect the changes
        await shopService.editPath(editedShopItem.shoid, path)
        editedShopItem.path = path
      }

      res.send(editedShopItem)
    } catch (err) {
      next(err)
    }
  },

  // handle request to delete an item from the shop
  router.delete(
    '/shop/:shoid',
    auth.verifyToken,
    fileUpload(),
    validate('params', schemas.delete),
    async (req, res, next) => {
      try {
        // delete the shop item in the database
        const deletedPath = await shopService.delete(req.params.shoid)
        await spaceService.delete(deletedPath)
        res.send()
      } catch (err) {
        next(err)
      }
    }
  )
)

module.exports = router
