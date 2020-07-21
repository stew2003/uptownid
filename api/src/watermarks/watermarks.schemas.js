const Joi = require('@hapi/joi')
const global = require('../utils/global.schemas')

module.exports = {
  create: Joi.object()
    .keys({
      sid: global.id,
      x: global.float,
      y: global.float,
      width: global.float.min(0)
    })
    .required(),

  png: Joi.object()
    .keys({
      image: global.png.required()
    })
    .required(),

  edit: Joi.object()
    .keys({
      wmid: global.id,
      x: global.float,
      y: global.float,
      width: global.float.min(0),
      // optional image for editing
      image: Joi.string().optional()
    })
    .required(),

  editPng: Joi.object()
    .keys({
      image: global.png.optional()
    })
    .allow(null)
}
