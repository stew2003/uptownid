const Joi = require('@hapi/joi')
const global = require('./global_schemas')

const newOption = Joi.object()
  .keys({
    rid: global.idSchema,
    strictName: global.strictNameSchema,
    friendlyName: global.friendlyNameSchema
  })
  .required()

const icon = Joi.object()
  .keys({
    file: global.pngSchema
  })
  .required()

const editOption = Joi.object()
  .keys({
    oid: global.idSchema,
    rid: global.idSchema,
    strictName: global.strictNameSchema,
    friendlyName: global.friendlyNameSchema,
    // optional image for editing
    file: Joi.string().optional()
  })
  .required()

const editIcon = Joi.object()
  .keys({
    file: global.pngSchema.optional()
  })
  .allow(null)

const editOptionOrder = Joi.array().items(
  Joi.object()
    .keys({
      oid: global.idSchema
    })
    .unknown(true)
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
  editIcon,
  editOptionOrder,
  deleteOption
}
