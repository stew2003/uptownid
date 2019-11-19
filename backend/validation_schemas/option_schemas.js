const Joi = require('@hapi/joi')
const global = require('./global_schemas')

const newOption = Joi.object()
  .keys({
    strictName: global.strictNameSchema,
    friendlyName: global.friendlyNameSchema,
    row: Joi.number()
      .min(1)
      .required()
  })
  .required()

const icon = Joi.object()
  .keys({
    file: global.pngSchema
  })
  .required()

const deleteOption = Joi.object()
  .keys({
    oid: global.idSchema
  })
  .required()

module.exports = {
  newOption,
  icon,
  deleteOption
}
