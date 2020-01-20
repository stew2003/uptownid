const Joi = require('@hapi/joi')
const global = require('./global')

module.exports = {
  new: Joi.object()
    .keys({
      name: global.friendlyName,
      email: Joi.string()
        .email()
        .required()
    })
    .required(),

  delete: Joi.object()
    .keys({
      uid: global.id
    })
    .required()
}
