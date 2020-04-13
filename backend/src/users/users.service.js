const pool = require('../utils/connection')
const Errors = require('../utils/errors')

module.exports = {
  // add a new entry in teh gallery
  add: async ({ name, email }) => {
    try {
      const newUser = await pool.query(
        'INSERT IGNORE INTO Users (name, email) VALUES (?, ?); SELECT * FROM Users WHERE email = ?;',
        [name, email, email]
      )

      // if the new user isn't null
      if (!newUser[1][0]) {
        throw new Error('The user was not created correctly.')
      }

      return newUser[1][0]
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // delete a user
  delete: async (uid) => {
    try {
      // apply deletion to users table
      await pool.query('DELETE FROM Users WHERE uid = ?;', [uid])
      return
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // get all users
  get: async () => {
    try {
      const users = await pool.query('SELECT * FROM Users;')
      return users
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  }
}
