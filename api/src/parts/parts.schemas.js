const Joi = require('@hapi/joi')
const global = require('../utils/global.schemas')

module.exports = {
  create: Joi.object()
    .keys({
      // part info
      pid: global.id,
      strictName: global.strictName,
      friendlyName: global.friendlyName,

      // default part meta info
      oid: global.id,
      x: global.float,
      y: global.float,
      width: global.float.min(0),
      price: Joi.number()
        .precision(2)
        .min(0)
        .required()
    })
    .required(),

  png: Joi.object()
    .keys({
      image: global.png.required()
    })
    .required(),

  edit: Joi.object()
    .keys({
      pid: global.id,
      strictName: global.strictName,
      friendlyName: global.friendlyName,
      defaultPmid: global.id
    })
    .required(),

  editOrder: Joi.object()
    .keys({
      sid: global.id,
      parts: Joi.array()
        .items(
          Joi.object()
            .keys({
              pid: global.id
            })
            .unknown(true)
        )
        .required()
    })
    .required()
}
