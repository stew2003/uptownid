const pool = require('../utils/connection')
const Errors = require('../utils/errors')

module.exports = {
  // add a new watermark
  create: async ({ sid, x, y, width }) => {
    try {
      const newWatermark = await pool.query(
        'INSERT INTO Watermarks (sid, x, y, width) VALUES (?,?,?,?); SELECT * FROM Watermarks WHERE wmid = LAST_INSERT_ID();',
        [sid, x, y, width]
      )

      if (!newWatermark[1][0]) {
        throw new Error('The new watermark was not added correctly.')
      }

      return newWatermark[1][0]
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // edit the positioning of the watermark
  edit: async ({ wmid, x, y, width }) => {
    try {
      const editedWatermark = await pool.query(
        'UPDATE Watermarks SET x = ?, y = ?, width = ? WHERE wmid = ?; SELECT * FROM Watermarks WHERE wmid = ?;',
        [x, y, width, wmid, wmid]
      )
      // if the  edited watermark does not exist
      if (!editedWatermark[1][0]) {
        throw new Error('The watermark was not edited correctly')
      }

      return editedWatermark[1][0]
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // edit the path attribute of a watermark
  editPath: async (wmid, path) => {
    try {
      // apply edit within the watermarks table
      await pool.query('UPDATE Watermarks SET path = ? WHERE wmid = ?;', [
        path,
        wmid
      ])

      return
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // delete a watermark by it's wmid
  delete: async (wmid) => {
    try {
      // apply deletion within the watermarks table
      await pool.query('DELETE FROM Watermarks WHERE wmid = ?;', [wmid])

      return
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // get a specific watermark
  get: async (wmid) => {
    try {
      const watermark = await pool.query(
        'SELECT * FROM Watermarks WHERE wmid = ?;',
        [wmid]
      )
      return watermark[0]
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // get a specific watermark by shoe
  getByShoe: async (sid) => {
    try {
      const watermark = await pool.query(
        'SELECT * FROM Watermarks WHERE sid = ?;',
        sid
      )
      return watermark[0]
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // get all of the watermarks
  getAll: async () => {
    try {
      const watermark = await pool.query(
        'SELECT * FROM Watermarks ORDER BY wmid;'
      )
      return watermark
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  }
}
