const Joi = require('@hapi/joi')
const global = require('../utils/global.schemas')

module.exports = {
  delete: Joi.object()
    .keys({
      uid: global.id
    })
    .required()
}
