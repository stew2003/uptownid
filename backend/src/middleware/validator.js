const Errors = require('../utils/errors')
const config = require('../utils/config')

const validate = (origin, schema) => {
  return async (req, res, next) => {
    try {
      if (config.prod) console.log(req[origin])
      await schema.validate(req[origin], {
        abortEarly: false,
        convert: true
      })
      next()
    } catch (err) {
      next(new Errors.BadRequest(err.message))
    }
  }
}

module.exports = {
  validate
}
