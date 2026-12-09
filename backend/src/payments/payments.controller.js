const express = require('express')

const { v4: uuidv4 } = require('uuid')

const sys = require('../utils/system')

const { validate } = require('../middleware/validator')
const schemas = require('./payments.schemas')

const paymentsService = require('./payments.service')
const shopService = require('../shop/shop.service')
const galleryService = require('../gallery/gallery.service')
const spaceService = require('../spaces/space.service')

const router = express.Router()

router.post(
  '/payments/cart/editor',
  validate('body', schemas.createEditorCart),
  async (req, res, next) => {
    try {
      const { subtotal, shipping, total } = await paymentsService.editorTotal(
        req.body
      )
      const { image } = await galleryService.createImage(req.body)

      // create the path to the image
      const path = `${sys.purchasePath}/purchase-${uuidv4()}.png`

      // upload to the digital ocean psace
      await spaceService.upload({ data: image }, path)

      res.send({ subtotal, shipping, total, preview: path })
    } catch (err) {
      next(new Error.InternalServerError(err.message))
    }
  }
)

router.post(
  '/payments/cart/shop',
  validate('body', schemas.createShopCart),
  async (req, res, next) => {
    try {
      const { subtotal, shipping, total } = await paymentsService.shopTotal(
        req.body
      )

      const shopItem = await shopService.get(req.body.shoid)

      res.send({ subtotal, shipping, total, preview: shopItem.path })
    } catch (err) {
      next(new Error.InternalServerError(err.message))
    }
  }
)

module.exports = router
