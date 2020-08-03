const pool = require('../utils/connection')
const Errors = require('../utils/errors')

module.exports = {
  // add a new part
  create: async ({ sid, htmlId, strictName, friendlyName }) => {
    try {
      const newPart = await pool.query(
        'INSERT INTO Parts (sid, htmlId, strictName, friendlyName) VALUES (?, ?, ?,?); SELECT * FROM Parts WHERE pid = LAST_INSERT_ID()',
        [sid, htmlId, strictName, friendlyName]
      )
      // if the new part does not exist
      if (!newPart[1][0]) {
        throw new Error('The part was not added correctly.')
      }

      return newPart[1][0]
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // edit a part
  edit: async ({ pid, strictName, friendlyName, defaultPmid }) => {
    try {
      const editedPart = await pool.query(
        'UPDATE Parts SET strictName = ?, friendlyName = ?, defaultPmid = ?, isFinished = 1 WHERE pid = ?; SELECT * FROM Parts WHERE pid = ?;',
        [strictName, friendlyName, defaultPmid, pid, pid]
      )
      // if the new part does not exist
      if (!editedPart[1][0]) {
        throw new Error('The part was not edited correctly.')
      }

      return editedPart[1][0]
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // edit the order of parts
  editOrder: async (pid, position) => {
    try {
      // apply edits to the parts table
      await pool.query('UPDATE Parts SET position = ? WHERE pid = ?;', [
        position,
        pid
      ])
      return
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // get a a specific part by pid
  get: async (pid) => {
    try {
      const part = await pool.query('SELECT * FROM Parts WHERE pid = ?;', [pid])
      const partMeta = await pool.query(
        'SELECT * FROM PartMeta WHERE pid = ?;',
        [pid]
      )
      return { part: part[0], partMeta }
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // get all parts related to a sid
  getByShoe: async (sid, isFinished = 1) => {
    try {
      const parts = await pool.query(
        'SELECT * FROM Parts WHERE sid = ? AND isFinished = ? ORDER BY position ASC;',
        [sid, isFinished]
      )
      return parts
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  }
}
