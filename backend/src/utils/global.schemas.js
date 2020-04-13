const Joi = require('@hapi/joi')

module.exports = {
  strictName: Joi.string()
    .strict()
    .lowercase()
    .regex(/^\S*$/)
    .required(),

  friendlyName: Joi.string()
    .strict()
    .trim()
    .required(),

  id: Joi.number()
    .integer()
    .min(1)
    .required(),

  float: Joi.number().required(),

  png: Joi.object()
    .keys({
      name: Joi.string()
        .strict()
        .lowercase()
        .regex(/^\S*$/)
        .required(),
      mimetype: Joi.string()
        .strict()
        .valid('image/png')
    })
    .unknown()
}
