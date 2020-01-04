const Joi = require('@hapi/joi')
const global = require('./global_schemas')

const download = Joi.object()
  .keys({
    partMeta: Joi.array().items(
      Joi.object()
        .keys({
          imgPath: global.strictNameSchema,
          imgWidth: global.idSchema,
          imgX: global.idSchema,
          imgY: global.idSchema
        })
        .required()
    )
  })
  .required()
module.exports = {
  download
}
