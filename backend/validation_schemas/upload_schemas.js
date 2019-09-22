const Joi = require('@hapi/joi')
const global = require('./global_schemas')

const asset = Joi.object()
  .keys({
    strictName: global.strictNameSchema,
    friendlyName: global.friendlyNameSchema
  })
  .required()

const icon = Joi.object()
  .keys({
    file: global.pngSchema
  })
  .required()

const svg = Joi.object()
  .keys({
    file: Joi.object()
      .keys({
        name: global.strictNameSchema,
        mimetype: Joi.string().valid('image/svg+xml')
      })
      .unknown()
      .required()
  })
  .required()

const part = Joi.object()
  .keys({
    // part info
    pid: global.idSchema,
    strictName: global.strictNameSchema,
    friendlyName: global.friendlyNameSchema,

    // default part meta info
    cid: global.idSchema,
    mid: global.idSchema,
    imgX: global.floatSchema,
    imgY: global.floatSchema,
    imgWidth: global.floatSchema.min(0),
    // eslint-disable-next-line prettier/prettier
    price: Joi.number().precision(2).min(0).required(),
  })
  .required()

const partMeta = Joi.object()
  .keys({
    pid: global.idSchema,
    cid: global.idSchema,
    mid: global.idSchema,
    imgX: global.floatSchema,
    imgY: global.floatSchema,
    imgWidth: global.floatSchema.min(0),
    // eslint-disable-next-line prettier/prettier
    price: Joi.number().precision(2).min(0).required(),
  })
  .required()

const png = Joi.object()
  .keys({
    image: global.pngSchema.required()
  })
  .required()

module.exports = {
  asset,
  icon,
  svg,
  part,
  partMeta,
  png
}
