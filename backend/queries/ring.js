const pool = require('./connection')
const Errors = require('../utils/errors')

module.exports = {
  // add a new ring
  new: async ({ strictName, friendlyName }) => {
    try {
      const newRing = await pool.query(
        'INSERT INTO Rings (strictName, friendlyName) VALUES (?, ?); SELECT * FROM Rings WHERE rid = LAST_INSERT_ID()',
        [strictName, friendlyName]
      )
      // if the new part does not exist
      if (!newRing[1][0]) {
        throw new Error('The part was not added correctly.')
      }

      return newRing[1][0]
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // edit the name of a ring
  edit: async ({ rid, strictName, friendlyName }) => {
    try {
      const editedRing = await pool.query(
        'UPDATE Rings SET strictName = ?, friendlyName = ? WHERE rid = ?; SELECT * FROM Rings WHERE rid = ?;',
        [strictName, friendlyName, rid, rid]
      )
      // if the new ring does not exist
      if (!editedRing[1][0]) {
        throw new Error('The ring wa snot edited correctly')
      }

      return editedRing[1][0]
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // edit the order of the rings
  editOrder: async (rid, position) => {
    try {
      // apply edit to rings table
      await pool.query('UPDATE Rings SET position = ? WHERE rid = ?;', [
        position,
        rid
      ])
      return
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // remove an existing ring by rid
  delete: async (rid) => {
    try {
      // apply deletion to options table
      await pool.query('DELETE FROM Rings WHERE rid = ?;', [rid])

      return
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // get a specific ring
  get: async (rid) => {
    try {
      const ring = await pool.query('SELECT * FROM Rings WHERE rid = ?;', [rid])
      return ring[0]
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // get all of the rings
  getAll: async () => {
    try {
      const rings = await pool.query('SELECT * FROM Rings ORDER BY rid;')
      return rings
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  }
}
