const pool = require('./connection')
const Errors = require('../utils/errors')

module.exports = {
  // add a new part meta
  new: async ({ pid, oid, imgX, imgY, imgWidth, price }) => {
    try {
      const newPartMeta = await pool.query(
        'INSERT INTO PartMeta (pid, oid, imgX, imgY, imgWidth, price) VALUES (?,?,?,?,?,?); SELECT pm.*, p.sid AS sid FROM PartMeta pm JOIN Parts p ON pm.pid = p.pid WHERE pmid = LAST_INSERT_ID();',
        [pid, oid, imgX, imgY, imgWidth, price]
      )

      if (!newPartMeta[1][0]) {
        throw new Error('The part meta was not added correctly.')
      }

      return newPartMeta[1][0]
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // edit part meta
  edit: async ({ pmid, imgX, imgY, imgWidth, price }) => {
    try {
      const editedPartMeta = await pool.query(
        'UPDATE PartMeta SET imgX = ?, imgY = ?, imgWidth = ?, price = ? WHERE pmid = ?; SELECT pm.*, p.sid AS sid FROM PartMeta pm JOIN Parts p ON pm.pid = p.pid WHERE pmid = ?;',
        [imgX, imgY, imgWidth, price, pmid, pmid]
      )

      if (!editedPartMeta[1][0]) {
        throw new Error('The part meta was not edited correctly.')
      }

      return editedPartMeta[1][0]
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // edit the img_path attribute of a part_meta
  editPath: async (pmid, imgPath) => {
    try {
      // apply edit within the part_meta table
      await pool.query('UPDATE PartMeta SET imgPath = ? WHERE pmid = ?;', [
        imgPath,
        pmid
      ])

      return
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // delete a part meta by its primary keys
  delete: async (pmid) => {
    try {
      // apply deletion
      const deletedPath = await pool.query(
        'SELECT imgPath FROM PartMeta WHERE pmid = ?; DELETE FROM PartMeta WHERE pmid = ?;',
        [pmid, pmid]
      )
      return deletedPath[0][0].imgPath
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // get a specific part meta by pmid
  get: async (pmid) => {
    try {
      const partMeta = await pool.query(
        'SELECT * FROM PartMeta WHERE pmid = ?;',
        [pmid]
      )
      return partMeta[0]
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // get a partMeta by its different foreign keys
  getByKeys: async ({ pid, oid }) => {
    try {
      const partMeta = await pool.query(
        'SELECT pm.*, p.htmlId FROM PartMeta pm JOIN Parts p ON p.pid = pm.pid WHERE pm.pid = ? AND pm.oid = ?;',
        [pid, oid]
      )
      return partMeta[0]
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // get all part meta by a part id
  getByPart: async (pid) => {
    try {
      const partMeta = await pool.query(
        'SELECT * FROM PartMeta WHERE pid = ?;',
        [pid]
      )
      return partMeta
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // get the default part meta for a part
  getDefault: async (pid) => {
    try {
      const defaultPartMeta = await pool.query(
        'SELECT * FROM PartMeta WHERE pmid IN (SELECT defaultPmid FROM Parts WHERE pid = ?);',
        [pid, pid]
      )
      return defaultPartMeta[0]
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // get all default part metas for a shoe
  getDefaults: async (sid) => {
    try {
      const defaultPartMeta = await pool.query(
        'SELECT pm.*, p.htmlId FROM PartMeta pm JOIN Parts p ON p.pid = pm.pid WHERE pmid IN (SELECT defaultPmid FROM Parts WHERE sid = ?);',
        [sid]
      )
      return defaultPartMeta
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  }
}
