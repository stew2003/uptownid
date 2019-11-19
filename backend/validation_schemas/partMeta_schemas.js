const Joi = require('@hapi/joi')
const global = require('./global_schemas')

const newPartMeta = Joi.object()
  .keys({
    pid: global.idSchema,
    oid: global.idSchema,
    imgX: global.floatSchema,
    imgY: global.floatSchema,
    imgWidth: global.floatSchema.min(0),
    // eslint-disable-next-line prettier/prettier
    price: Joi.number().precision(2).min(0).required(),
  })
  .required()

const png = Joi.object()
  .keys({
    image: global.pngSchema.required()
  })
  .required()

const editPartMeta = Joi.object()
  .keys({
    pmid: global.idSchema,
    imgX: global.floatSchema,
    imgY: global.floatSchema,
    imgWidth: global.floatSchema.min(0),
    // eslint-disable-next-line prettier/prettier
    price: Joi.number().precision(2).min(0).required(),
    // optional image for editing
    image: Joi.string().optional()
  })
  .required()

const editPng = Joi.object()
  .keys({
    image: global.pngSchema.optional()
  })
  .allow(null)

const deletePartMeta = Joi.object()
  .keys({
    pmid: global.idSchema
  })
  .required()

module.exports = {
  newPartMeta,
  png,
  editPartMeta,
  editPng,
  deletePartMeta
}
