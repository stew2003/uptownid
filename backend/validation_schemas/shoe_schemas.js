const Joi = require('@hapi/joi')
const global = require('./global_schemas')

const newShoe = Joi.object()
  .keys({
    strictName: global.strictNameSchema,
    friendlyName: global.friendlyNameSchema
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

const editShoe = Joi.object()
  .keys({
    sid: global.idSchema,
    strictName: global.strictNameSchema,
    friendlyName: global.friendlyNameSchema,
    // eslint-disable-next-line prettier/prettier
    isReady: Joi.number().integer().min(0).max(1).required(),

    // the svg path is not actually editable, it is just sent along
    svgPath: Joi.string().optional()
  })
  .required()

const deleteShoe = Joi.object()
  .keys({
    sid: global.idSchema
  })
  .required()

module.exports = {
  newShoe,
  svg,
  editShoe,
  deleteShoe
}
