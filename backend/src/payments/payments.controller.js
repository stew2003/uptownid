const express = require('express')

const auth = require('../middleware/auth')
const Errors = require('../utils/errors')

const { validate } = require('../middleware/validator')
const schemas = require('./payments.schemas')

const stripe = require('stripe')(process.env.STRIPE_SECRET)

const router = express.Router()

router.post(
  '/payments/create-payment-intent',
  validate('body', schemas.createPaymentIntent),
  async (req, res, next) => {
    try {
      const shoe = 100
    } catch (err) {
      next(new Errors.InternalServerError(err.message))
    }
  }
)

module.exports = router
