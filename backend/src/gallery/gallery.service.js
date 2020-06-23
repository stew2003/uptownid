const pool = require('../utils/connection')
const Errors = require('../utils/errors')

module.exports = {
  // add a new entry in teh gallery
  add: async ({ uid, name }) => {
    try {
      const newEntry = await pool.query(
        'INSERT INTO Gallery (uid, name, created) VALUES (?, ?, NOW()); SELECT g.*, u.name AS user FROM Gallery g JOIN Users u ON g.uid = u.uid WHERE gid = LAST_INSERT_ID();',
        [uid, name]
      )

      // if the new entry isn't null
      if (!newEntry[1][0]) {
        throw new Error('The image was not added to the gallery correctly.')
      }

      return newEntry[1][0]
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // edit an existing image's path by gid
  editPath: async (gid, path) => {
    try {
      // apply edit to the image
      await pool.query('UPDATE Gallery SET path = ? WHERE gid = ?;', [
        path,
        gid
      ])

      return
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // delete an existing image by gid
  delete: async (gid) => {
    try {
      // apply deletion to the gallery table
      const deletedPath = await pool.query(
        'SELECT path FROM Gallery WHERE gid = ?; DELETE FROM Gallery WHERE gid = ?;',
        [gid, gid]
      )

      // if the image path is not defined
      if (!deletedPath[0][0].path) {
        throw new Error('The image was not deleted successfully.')
      }

      return deletedPath[0][0].path
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // get the gallery
  get: async (limit) => {
    try {
      const gallery = await pool.query(
        'SELECT g.*, u.name AS user FROM Gallery g JOIN Users u ON g.uid = u.uid ORDER BY created DESC LIMIT ?;',
        [limit]
      )
      return gallery
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // get the admin version of the gallery
  getAdmin: async (limit) => {
    try {
      const gallery = await pool.query(
        'SELECT g.*, u.name AS user, u.email AS email FROM Gallery g JOIN Users u ON g.uid = u.uid ORDER BY created DESC LIMIT ?;',
        [limit]
      )
      return gallery
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  }
}
