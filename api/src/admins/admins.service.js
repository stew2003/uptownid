const pool = require('../utils/connection')
const Errors = require('../utils/errors')

module.exports = {
  // create a new administrator
  create: async ({ name, email }) => {
    try {
      const newAdmin = await pool.query(
        'INSERT INTO Admins (name, email) VALUES (?,?); SELECT * FROM Admins WHERE aid = LAST_INSERT_ID();',
        [name, email]
      )
      // if the new_option isn't null
      if (!newAdmin[1][0]) {
        throw new Errors.InternalServerError(
          'The admin was not added correctly.'
        )
      }

      return newAdmin[1][0]
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // set an admin token by aid
  setToken: async (aid, token) => {
    try {
      await pool.query('UPDATE Admins SET token = ? WHERE aid = ?;', [
        token,
        aid
      ])
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // delete an admin
  delete: async (aid) => {
    try {
      // apply deletion to admins table
      await pool.query('DELETE FROM Admins WHERE aid = ?;', [aid])
      return
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // get all admins name and email
  getAll: async () => {
    try {
      // get all admins
      const admins = await pool.query('SELECT aid, name, email FROM Admins;')
      return admins
    } catch (err) {
      throw new Errors.InternalServerError('Could not get admins.')
    }
  },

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
        return admin[0].aid
      } catch (err) {
        throw new Errors.InternalServerError(err.message)
      }
    } else {
      throw new Errors.InternalServerError('No email was provided.')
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
