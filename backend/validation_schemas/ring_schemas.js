const Joi = require('@hapi/joi')
const global = require('./global_schemas')

const newRing = Joi.object()
  .keys({
    strictName: global.strictNameSchema,
    friendlyName: global.friendlyNameSchema
  })
  .required()

const editRingOrder = Joi.array().items(
  Joi.object().keys({
    rid: global.idSchema,
    position: Joi.number().min(0)
  })
)

const editRing = Joi.object().keys({
  rid: global.idSchema,
  strictName: global.strictNameSchema,
  friendlyName: global.friendlyNameSchema
})

const deleteRing = Joi.object()
  .keys({
    rid: global.idSchema
  })
  .required()

module.exports = {
  newRing,
  editRingOrder,
  editRing,
  deleteRing
}
