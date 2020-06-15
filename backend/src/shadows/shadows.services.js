const pool = require('../utils/connection')
const Errors = require('../utils/errors')

module.exports = {
  // add a new shadows
  create: async ({ sid, x, y, width }) => {
    try {
      const newShadow = await pool.query(
        'INSERT INTO Shadows (sid, x, y, width) VALUES (?,?,?,?); SELECT * FROM Shadows WHERE shid = LAST_INSERT_ID();',
        [sid, x, y, width]
      )

      if (!newShadow[1][0]) {
        throw new Error('The new shadow was not added correctly.')
      }

      return newShadow[1][0]
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // edit the positioning of the shadow
  edit: async ({ shid, x, y, width }) => {
    try {
      const editedShadow = await pool.query(
        'UPDATE Shadows SET x = ?, y = ?, width = ? WHERE shid = ?; SELECT * FROM Shadows WHERE shid = ?;',
        [x, y, width, shid, shid]
      )
      // if the  edited shadow does not exist
      if (!editedShadow[1][0]) {
        throw new Error('The shadow was not edited correctly')
      }

      return editedShadow[1][0]
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // edit the path attribute of a shadow
  editPath: async (shid, path) => {
    try {
      // apply edit within the shadows table
      await pool.query('UPDATE Shadows SET path = ? WHERE shid = ?;', [
        path,
        shid
      ])

      return
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // delete a shadow by it's shid
  delete: async (shid) => {
    try {
      // apply deletion withing the shadows table
      await pool.query('DELETE FROM Shadows WHERE shid = ?;', [shid])

      return
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // get a specific shadow
  get: async (shid) => {
    try {
      const shadow = await pool.query('SELECT * FROM Shadows WHERE shid = ?;', [
        shid
      ])
      return shadow[0]
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // get a specific shadow by shoe
  getByShoe: async (sid) => {
    try {
      const shadow = await pool.query('SELECT * FROM Shadows WHERE sid = ?;', [
        sid
      ])
      return shadow[0]
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // get all of the shadows
  getAll: async () => {
    try {
      const shadows = await pool.query('SELECT * FROM Shadows ORDER BY shid;')
      return shadows
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  }
}
