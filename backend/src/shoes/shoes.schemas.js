const Joi = require('@hapi/joi')
const global = require('../utils/global.schemas')

module.exports = {
  create: Joi.object()
    .keys({
      strictName: global.strictName,
      friendlyName: global.friendlyName,
      price: global.price
    })
    .required(),

  shoeFiles: Joi.object()
    .keys({
      file: Joi.object()
        .keys({
          name: global.strictName,
          mimetype: Joi.string().valid('image/svg+xml')
        })
        .unknown()
        .required()
    })
    .required(),

  edit: Joi.object()
    .keys({
      sid: global.id,
      strictName: global.strictName,
      friendlyName: global.friendlyName,
      price: global.price,
      stock: global.id,
      isReady: Joi.number()
        .integer()
        .min(0)
        .max(1)
        .required(),
      isPurchasable: Joi.number()
        .integer()
        .min(0)
        .max(1)
        .required(),
      // the svg path is not actually editable, it is just sent along
      path: Joi.string().optional()
    })
    .required(),

  editPreview: Joi.object()
    .keys({
      sid: global.id
    })
    .required(),

  editPreviewFiles: Joi.object().keys({
    preview: global.png.required()
  }),

  delete: Joi.object()
    .keys({
      sid: global.id
    })
    .required()
}
