const express = require('express')

const stripe = require('stripe')(process.env.STRIPE_SECRET)
const { v4: uuidv4 } = require('uuid')

const Errors = require('../utils/errors')
const sys = require('../utils/system')

const { validate } = require('../middleware/validator')
const schemas = require('./payments.schemas')

const paymentsService = require('./payments.service')
const shopService = require('../shop/shop.service')
const galleryService = require('../gallery/gallery.service')
const shoesService = require('../shoes/shoes.service')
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

router.post(
  '/payments/payment-intent',
  validate('body', schemas.createPaymentIntent),
  async (req, res, next) => {
    try {
      const metadata = {
        preveiw: req.body.preview,
        size: req.body.size,
        localPickup: req.body.localPickup ? 'yes' : 'no',
        supplyingShoes: req.body.supplyingShoes ? 'yes' : 'no'
      }

      let total

      // if it is a custom shoe flow
      if (req.body.sid) {
        // don't sell the shoe if it is out of stock
        if ((await shoesService.getStock(req.body.sid)) < 1) {
          throw new Error('Item is out of stock. Please come back again soon.')
        }

        // eslint-disable-next-line prettier/prettier
        ({ total } = await paymentsService.editorTotal(req.body))

        metadata.sid = req.body.sid
      }

      // if it is a shop flow
      if (req.body.shoid) {
        // eslint-disable-next-line prettier/prettier
        ({ total } = await paymentsService.shopTotal(req.body))

        metadata.shoid = req.body.shoid
      }

      // create a PaymentIntent with the order amount and currency
      const paymentIntent = await stripe.paymentIntents.create({
        amount: total * 100,
        currency: 'usd',
        payment_method_types: ['card'],
        metadata
      })

      // send publishable key and PaymentIntent details to client
      res.send({
        clientSecret: paymentIntent.client_secret
      })
    } catch (err) {
      next(new Errors.InternalServerError(err.message))
    }
  }
)

router.post('/payments/webhook', async (req, res, next) => {
  try {
    const signature = req.headers['stripe-signature']
    const event = stripe.webhooks.constructEvent(
      req.rawBody,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET
    )
    if (event.type === 'payment_intent.succeeded') {
      await shoesService.sell(event.data.object.metadata.sid)
      console.log('Payment succeeded.')
    } else if (event.type === 'payment_intent.payment_failed') {
      console.log('Payment failed.')
    }

    res.sendStatus(200)
  } catch (err) {
    next(new Errors.InternalServerError(err.message))
  }
})

router.get(
  '/payments/payment_intents/status',
  validate('query', schemas.getStatus),
  async (req, res, next) => {
    try {
      const paymentIntent = await stripe.paymentIntents.retrieve(req.query.id)
      res.send({ paymentIntent: { status: paymentIntent.status } })
    } catch (err) {
      next(new Errors.InternalServerError(err.message))
    }
  }
)

module.exports = router
