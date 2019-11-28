const pool = require('./database')
const Errors = require('../utils/errors')

module.exports = {
  // get admin associated with an email
  getByEmail: async (email) => {
    // check that an email is passed into the function
    if (email) {
      try {
        const admin = await pool.query(
          'SELECT * FROM Admins WHERE email = ?;',
          [email]
        )

        // if the admin doesn't exist throw an error
        if (!admin[0]) {
          throw new Error('There is no admin with that email!')
        }
        return admin[0].uid
      } catch (err) {
        throw new Errors.InternalServerError(err.message)
      }
    } else {
      throw new Errors.InternalServerError('No email was provided.')
    }
  },

  // set an admin token by uid
  setToken: async (uid, token) => {
    try {
      await pool.query('UPDATE Admins SET token = ? WHERE uid = ?;', [
        token,
        uid
      ])
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // get the admin associated with a login token
  getByToken: async (token) => {
    // check that a token is passed into the function
    if (token) {
      try {
        const admin = await pool.query(
          'SELECT * FROM Admins WHERE token = ?;',
          [token]
        )

        // if the admin doesn't exist, throw an error
        if (!admin[0]) {
          throw new Error('There is no admin with that token.')
        }
        return admin[0]
      } catch (err) {
        throw new Errors.InternalServerError(err.message)
      }
    } else {
      throw new Errors.InternalServerError('No login token was provided')
    }
  }
}
