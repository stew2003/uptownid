const Joi = require('@hapi/joi')

const strictNameSchema = Joi.string()
  .strict()
  .lowercase()
  .regex(/^\S*$/)
  .required()

const friendlyNameSchema = Joi.string()
  .strict()
  .trim()
  .required()

const idSchema = Joi.number()
  .integer()
  .min(1)
  .required()

const floatSchema = Joi.number().required()

const pngSchema = Joi.object()
  .keys({
    name: strictNameSchema,
    mimetype: Joi.string()
      .strict()
      .valid('image/png')
  })
  .unknown()

module.exports = {
  strictNameSchema,
  friendlyNameSchema,
  idSchema,
  floatSchema,
  pngSchema
}
