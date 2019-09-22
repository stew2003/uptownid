const Joi = require('@hapi/joi')
const global = require('./global_schemas')

const color = Joi.object()
  .keys({
    cid: global.idSchema
  })
  .required()

const material = Joi.object()
  .keys({
    mid: global.idSchema
  })
  .required()

const shoe = Joi.object()
  .keys({
    sid: global.idSchema
  })
  .required()

const partMeta = Joi.object()
  .keys({
    pmid: global.idSchema
  })
  .required()

module.exports = {
  color,
  material,
  shoe,
  partMeta
}
