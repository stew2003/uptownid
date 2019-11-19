const Joi = require('@hapi/joi')
const global = require('./global_schemas')

const newPart = Joi.object()
  .keys({
    // part info
    pid: global.idSchema,
    strictName: global.strictNameSchema,
    friendlyName: global.friendlyNameSchema,

    // default part meta info
    oid: global.idSchema,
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

const editPart = Joi.object()
  .keys({
    pid: global.idSchema,
    strictName: global.strictNameSchema,
    friendlyName: global.friendlyNameSchema,
    defaultPmid: global.idSchema
  })
  .required()

module.exports = {
  newPart,
  png,
  editPart
}
