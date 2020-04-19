const Joi = require('@hapi/joi')
const global = require('../utils/global.schemas')

module.exports = {
  create: Joi.object()
    .keys({
      pid: global.id,
      oid: global.id,
      x: global.float,
      y: global.float,
      width: global.float.min(0),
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
      pmid: global.id,
      x: global.float,
      y: global.float,
      width: global.float.min(0),
      price: global.price,
      // optional image for editing
      image: Joi.string().optional()
    })
    .required(),

  editPng: Joi.object()
    .keys({
      image: global.png.optional()
    })
    .allow(null),

  delete: Joi.object()
    .keys({
      pmid: global.id
    })
    .required()
}
