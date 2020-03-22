const Joi = require('@hapi/joi')
const global = require('../utils/global.schemas')

module.exports = {
  png: Joi.object()
    .keys({
      image: global.png.required()
    })
    .required(),
  delete: Joi.object()
    .keys({
      gid: global.id
    })
    .required()
}
