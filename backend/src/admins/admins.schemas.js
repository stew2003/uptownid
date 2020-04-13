const Joi = require('@hapi/joi')
const global = require('../utils/global.schemas')

module.exports = {
  create: Joi.object()
    .keys({
      name: global.friendlyName,
      email: Joi.string()
        .email()
        .required()
    })
    .required(),

  delete: Joi.object()
    .keys({
      aid: global.id
    })
    .required()
}
