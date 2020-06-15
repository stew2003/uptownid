const Errors = require('../utils/errors')

const validate = (origin, schema) => {
  return async (req, res, next) => {
    try {
      if (process.env.NODE_ENV !== 'production') console.log(req[origin])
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
