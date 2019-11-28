const Joi = require('@hapi/joi')
const global = require('./global_schemas')

const newOption = Joi.object()
  .keys({
    rid: Joi.number()
      .min(1)
      .required(),
    strictName: global.strictNameSchema,
    friendlyName: global.friendlyNameSchema
  })
  .required()

const icon = Joi.object()
  .keys({
    file: global.pngSchema
  })
  .required()

const editOption = Joi.array().items(
  Joi.object().keys({
    oid: global.idSchema,
    position: Joi.number().min(0)
  })
)

const deleteOption = Joi.object()
  .keys({
    oid: global.idSchema
  })
  .required()

module.exports = {
  newOption,
  icon,
  editOption,
  deleteOption
}
