const Joi = require('@hapi/joi')
const global = require('./global_schemas')

const newAdmin = Joi.object()
  .keys({
    name: global.friendlyNameSchema,
    email: Joi.string()
      .email()
      .required()
  })
  .required()

const deleteAdmin = Joi.object()
  .keys({
    uid: global.idSchema
  })
  .required()

module.exports = {
  newAdmin,
  deleteAdmin
}
