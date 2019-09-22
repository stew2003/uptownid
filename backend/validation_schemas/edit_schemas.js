const Joi = require('@hapi/joi')
const global = require('./global_schemas')

const shoe = Joi.object()
  .keys({
    sid: global.idSchema,
    strictName: global.strictNameSchema,
    friendlyName: global.friendlyNameSchema,
    // eslint-disable-next-line prettier/prettier
    isReady: Joi.number().integer().min(0).max(1),

    // the svg path is not actually editable, it is just sent along
    svgPath: Joi.string()
      .regex(/^\/([A-z0-9-_+]+\/)*([A-z0-9]+\.(svg))$/)
      .optional()
  })
  .required()

const part = Joi.object()
  .keys({
    // part infro
    pid: global.idSchema,
    strictName: global.strictNameSchema,
    friendlyName: global.friendlyNameSchema,
    defaultPmid: global.idSchema
  })
  .required()

const partMeta = Joi.object()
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

const png = Joi.object()
  .keys({
    image: global.pngSchema.optional()
  })
  .allow(null)

module.exports = {
  part,
  partMeta,
  png,
  shoe
}
