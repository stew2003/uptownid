const express = require('express')

const adminsController = require('./admins/admins.controller')
const ringsController = require('./rings/rings.controller')
const optionsController = require('./options/options.controller')
const shoesController = require('./shoes/shoes.controller')
const partsController = require('./parts/parts.controller')
const partMetaController = require('./partMeta/partMeta.controller')
const authsController = require('./auths/auths.controller')
const shadowsController = require('./shadows/shadows.controller')
const watermarksController = require('./watermarks/watermarks.controller')
const galleryController = require('./gallery/gallery.controller')
const usersController = require('./users/users.controller')
const shopController = require('./shop/shop.controller')
const paymentsController = require('./payments/payments.controller')

const router = express.Router()

// mount all of the different routes onto one router
router.use('/', adminsController)
router.use('/', ringsController)
router.use('/', optionsController)
router.use('/', shoesController)
router.use('/', partsController)
router.use('/', partMetaController)
router.use('/', authsController)
router.use('/', shadowsController)
router.use('/', watermarksController)
router.use('/', galleryController)
router.use('/', usersController)
router.use('/', shopController)
router.use('/', paymentsController)

module.exports = router
