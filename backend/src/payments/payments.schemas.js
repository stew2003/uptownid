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
  })
}
