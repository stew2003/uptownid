const pool = require('./connection')
const Errors = require('../utils/errors')

module.exports = {
  // add a new option to the database
  new: async ({ rid, strictName, friendlyName }) => {
    try {
      const newOption = await pool.query(
        'INSERT INTO Options (rid, strictName, friendlyName) VALUES (?,?,?); SELECT * FROM Options WHERE oid = LAST_INSERT_ID();',
        [rid, strictName, friendlyName]
      )
      // if the new_option isn't null
      if (!newOption[1][0]) {
        throw new Errors.InternalServerError(
          'The option was not added correctly.'
        )
      }

      return newOption[1][0]
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // edit the name/row of an option
  edit: async ({ oid, rid, strictName, friendlyName }) => {
    try {
      // apply edits
      const editedOption = await pool.query(
        'UPDATE Options SET rid = ?, strictName = ?, friendlyName = ? WHERE oid = ?; SELECT o.*, r.friendlyName as ring FROM Options o JOIN Rings r ON r.rid = o.rid WHERE oid = ?;',
        [rid, strictName, friendlyName, oid, oid]
      )
      if (!editedOption[1][0]) {
        throw new Error('Option was not edited successfully')
      }
      return editedOption[1][0]
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // edit the order of options
  editOrder: async (oid, position) => {
    try {
      // apply edit options table
      await pool.query('UPDATE Options SET position = ? WHERE oid = ?;', [
        position,
        oid
      ])
      return
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // edit an existing option's path by oid
  editPath: async (oid, iconPath) => {
    try {
      // apply edit options table
      await pool.query('UPDATE Options SET iconPath = ? WHERE oid = ?;', [
        iconPath,
        oid
      ])
      return
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // remove an existing option by oid
  delete: async (oid) => {
    try {
      // apply deletion to options table
      const queryRes = await pool.query(
        'SELECT iconPath FROM Options WHERE oid = ?; DELETE FROM Options WHERE oid = ?;',
        [oid, oid]
      )

      // if the iconPath is not defined
      if (!queryRes[0][0].iconPath) {
        throw new Error('Option was not deleted succesfully.')
      }

      return queryRes[0][0].iconPath
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // get a specific option
  get: async (oid) => {
    try {
      const option = await pool.query(
        'SELECT o.*, r.friendlyName as ring FROM Options o JOIN Rings r ON r.rid = o.rid WHERE oid = ?;',
        [oid]
      )
      return option[0]
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // get all of the options
  getAll: async () => {
    try {
      const options = await pool.query(
        'SELECT o.*, r.friendlyName as ring FROM Options o JOIN Rings r ON r.rid = o.rid ORDER BY r.rid ASC, o.position ASC;'
      )
      return options
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // get all of the options associated with a part (pid)
  getByPart: async (pid) => {
    try {
      const options = await pool.query(
        'SELECT o.*, r.friendlyName as ring FROM Options o JOIN Rings r ON r.rid = o.rid WHERE o.oid IN (SELECT oid FROM PartMeta WHERE pid = ?) ORDER BY r.rid ASC, o.position ASC;',
        [pid]
      )
      return options
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  }
}
