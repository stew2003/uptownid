const pool = require('./connection')
const Errors = require('../utils/errors')

module.exports = {
  // add a new part meta
  new: async ({ sid, imgX, imgY, imgWidth }) => {
    try {
      const newShadow = await pool.query(
        'INSERT INTO Shadows (sid, imgX, imgY, imgWidth) VALUES (?,?,?,?); SELECT * FROM Shadows shid = LAST_INSERT_ID();',
        [sid, imgX, imgY, imgWidth]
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
  edit: async ({ shid, imgX, imgY, imgWidth }) => {
    try {
      const editedShadow = await pool.query(
        'UPDATE Shadows SET imgX = ?, imgY = ?, imgWidth = ? WHERE shid = ?; SELECT * FROM Shadows WHERE shid = ?;',
        [imgX, imgY, imgWidth, shid, shid]
      )
      // if the  edited shadow does not exist
      if (!editedShadow[1][0]) {
        throw new Error('The ring wa snot edited correctly')
      }

      return editedShadow[1][0]
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // edit the img_path attribute of a shadow
  editPath: async (shid, imgPath) => {
    try {
      // apply edit within the shadows table
      await pool.query('UPDATE Shadows SET imgPath = ? WHERE shid = ?;', [
        imgPath,
        shid
      ])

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

  // get all of the rings
  getAll: async () => {
    try {
      const shadows = await pool.query('SELECT * FROM Shadows ORDER BY shid;')
      return shadows
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  }
}
