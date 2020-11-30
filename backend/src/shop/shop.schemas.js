const Joi = require('@hapi/joi')
const global = require('../utils/global.schemas')

module.exports = {
  create: Joi.object()
    .keys({
      name: global.friendlyName,
      price: global.price
    })
    .required(),

  png: Joi.object()
    .keys({
      image: global.png.required()
    })
    .required(),

  edit: Joi.object()
    .keys({
      shoid: global.id,
      name: Joi.string().required(),
      price: global.price.required()
    })
    .required(),

  editPng: Joi.object()
    .keys({
      image: global.png.optional()
    })
    .allow(null),

  delete: Joi.object()
    .keys({
      shoid: global.id
    })
    .required()
}
