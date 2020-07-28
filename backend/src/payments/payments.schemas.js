const Joi = require('@hapi/joi')
const global = require('../utils/global.schemas')

module.exports = {
  createCart: Joi.object()
    .keys({
      sid: global.id,
      pmids: Joi.array()
        .items(global.id)
        .min(1)
    })
    .required(),

  createPaymentIntent: Joi.object()
    .keys({
      sid: global.id,
      pmids: Joi.array()
        .items(global.id)
        .min(1)
    })
    .required(),

  getStatus: Joi.object()
    .keys({
      id: Joi.string().regex(/^pi_/)
    })
    .required()
}
