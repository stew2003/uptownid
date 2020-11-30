const Joi = require('@hapi/joi')
const global = require('../utils/global.schemas')

const shippingDetails = {
  localPickup: Joi.boolean()
    .allow(false)
    .default(false),
  supplyingShoes: Joi.boolean()
    .allow(false)
    .default(false)
}

module.exports = {
  createEditorCart: Joi.object()
    .keys({
      sid: global.id,
      pmids: Joi.array()
        .items(global.id)
        .min(1),
      ...shippingDetails
    })
    .required(),

  createShopCart: Joi.object().keys({
    shoid: global.id,
    ...shippingDetails
  }),

  createPaymentIntent: Joi.object()
    .keys({
      shoid: global.id.optional(),
      sid: global.id.optional(),
      pmids: Joi.array()
        .items(global.id)
        .min(1)
        .optional(),
      preview: Joi.string()
        .uri()
        .required(),
      size: Joi.string()
        .valid(
          'M 3.5 / W 5',
          'M 4 / W 5.5',
          'M 4.5 / W 6',
          'M 5 / W 6.5',
          'M 5.5 / W 7',
          'M 6 / W 7.5',
          'M 6.5 / W 8',
          'M 7 / W 8.5',
          'M 7.5 / W 9',
          'M 8 / W 9.5',
          'M 8.5 / W 10',
          'M 9 / W 10.5',
          'M 9.5 / W 11',
          'M 10 / W 11.5',
          'M 10.5 / W 12',
          'M 11 / W 12.5',
          'M 11.5 / W 13',
          'M 12 / W 13.5',
          'M 12.5 / W 14',
          'M 13 / W 14.5',
          'M 14 / W 15.5',
          'M 15 / W 16.5',
          'M 16 / W 17.5',
          'M 17 / W 18.5',
          'M 18 / W 19.5'
        )
        .required(),
      supplyingShoes: Joi.boolean().required(),
      localPickup: Joi.boolean().required()
    })
    .with('sid', 'pmids')
    .xor('sid', 'shoid')
    .required(),

  getStatus: Joi.object()
    .keys({
      id: Joi.string().regex(/^pi_/)
    })
    .required()
}
