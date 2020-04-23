const express = require('express')

const stripe = require('stripe')(process.env.STRIPE_SECRET)

const Errors = require('../utils/errors')

const { validate } = require('../middleware/validator')
const schemas = require('./payments.schemas')

const paymentService = require('./payments.service')

const router = express.Router()

router.post(
  '/payments/payment-intent',
  validate('body', schemas.createPaymentIntent),
  async (req, res, next) => {
    try {
      const total = await paymentService.total(req.body)

      // create a PaymentIntent with the order amount and currency
      const paymentIntent = await stripe.paymentIntents.create({
        amount: total * 100,
        currency: 'usd',
        payment_method_types: ['card']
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
      console.log('Payment captured!')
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
