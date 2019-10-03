const Joi = require('@hapi/joi')
const global = require('./global_schemas')

const option = Joi.object()
  .keys({
    oid: global.idSchema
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
  option,
  shoe,
  partMeta
}
