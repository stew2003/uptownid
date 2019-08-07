const pool = require('./database')
const Errors = require('../utils/errors')

module.exports = {
  // get the admin with a specific email
  getAdmin: async (email) => {
    // check that an email is passed into the function
    if (email) {
      try {
        const admin = await pool.query(
          'SELECT * FROM Admins WHERE email = ?;',
          [email]
        )

        // if the admin doesn't exist throw an error
        if (!admin[0]) {
          throw new Errors.InternalServerError(
            'There is no admin with that email.'
          )
        }
        return admin[0]
      } catch (err) {
        throw new Errors.InternalServerError(err.message)
      }
    } else {
      throw new Errors.InternalServerError('Cannot get admin with no username.')
    }
  },

  // get all of the colors
  getColors: async () => {
    try {
      const colors = await pool.query('SELECT * FROM Colors;')
      return colors
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // get all of the materials
  getMaterials: async () => {
    try {
      const materials = await pool.query('SELECT * FROM Materials;')
      return materials
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // get all of the shoes
  getShoes: async () => {
    try {
      const shoes = await pool.query('SELECT * FROM Shoes;')
      return shoes
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  }
}
