const Joi = require('@hapi/joi')
const global = require('../utils/global.schemas')

module.exports = {
  create: Joi.object()
    .keys({
      strictName: global.strictName,
      friendlyName: global.friendlyName
    })
    .required(),

  edit: Joi.object()
    .keys({
      rid: global.id,
      strictName: global.strictName,
      friendlyName: global.friendlyName
    })
    .required(),

  delete: Joi.object()
    .keys({
      rid: global.id
    })
    .required()
}
