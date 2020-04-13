const Joi = require('@hapi/joi')
const global = require('../utils/global.schemas')

module.exports = {
  create: Joi.object()
    .keys({
      sid: global.id,
      pmids: Joi.array()
        .items(global.id)
        .min(1),
      designName: Joi.string()
        .allow('')
        .optional(),
      userName: Joi.string()
        .allow('')
        .optional(),
      userEmail: Joi.string()
        .email()
        .required()
    })
    .required(),

  delete: Joi.object()
    .keys({
      gid: global.id
    })
    .required()
}
