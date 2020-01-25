const Joi = require('@hapi/joi')
const global = require('../utils/global.schemas')

module.exports = {
  create: Joi.object()
    .keys({
      rid: global.id,
      strictName: global.strictName,
      friendlyName: global.friendlyName
    })
    .required(),

  icon: Joi.object()
    .keys({
      file: global.png.required()
    })
    .required(),

  edit: Joi.object()
    .keys({
      oid: global.id,
      rid: global.id,
      strictName: global.strictName,
      friendlyName: global.friendlyName,
      // optional image for editing
      file: Joi.string().optional()
    })
    .required(),

  editIcon: Joi.object()
    .keys({
      file: global.png.optional()
    })
    .allow(null),

  editOrder: Joi.array()
    .items(
      Joi.object()
        .keys({
          oid: global.id
        })
        .unknown(true)
    )
    .required(),

  delete: Joi.object()
    .keys({
      oid: global.id
    })
    .required()
}
