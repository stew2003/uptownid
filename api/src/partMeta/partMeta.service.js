const pool = require('../utils/connection')
const Errors = require('../utils/errors')

module.exports = {
  // add a new part meta
  create: async ({ pid, oid, x, y, width, price }) => {
    try {
      const newPartMeta = await pool.query(
        'INSERT INTO PartMeta (pid, oid, x, y, width, price) VALUES (?,?,?,?,?,?); SELECT pm.*, p.sid AS sid FROM PartMeta pm JOIN Parts p ON pm.pid = p.pid WHERE pmid = LAST_INSERT_ID();',
        [pid, oid, x, y, width, price]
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
  edit: async ({ pmid, x, y, width, price }) => {
    try {
      const editedPartMeta = await pool.query(
        'UPDATE PartMeta SET x = ?, y = ?, width = ?, price = ? WHERE pmid = ?; SELECT pm.*, p.sid AS sid FROM PartMeta pm JOIN Parts p ON pm.pid = p.pid WHERE pmid = ?;',
        [x, y, width, price, pmid, pmid]
      )

      if (!editedPartMeta[1][0]) {
        throw new Error('The part meta was not edited correctly.')
      }

      return editedPartMeta[1][0]
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // edit the path attribute of a part_meta
  editPath: async (pmid, path) => {
    try {
      // apply edit within the part_meta table
      await pool.query('UPDATE PartMeta SET path = ? WHERE pmid = ?;', [
        path,
        pmid
      ])

      return
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // delete a part meta by its primary paths
  delete: async (pmid) => {
    try {
      // apply deletion
      const deletedPath = await pool.query(
        'SELECT path FROM PartMeta WHERE pmid = ?; DELETE FROM PartMeta WHERE pmid = ?;',
        [pmid, pmid]
      )
      return deletedPath[0][0].path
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

  // get many partMetas by an array of pmids
  getMany: async (pmids) => {
    try {
      const partMeta = await pool.query(
        'SELECT * FROM PartMeta pm JOIN Parts p ON p.pid = pm.pid WHERE pmid IN (?) ORDER BY p.position DESC;',
        [pmids]
      )
      return partMeta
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
        'SELECT pm.*, p.htmlId FROM PartMeta pm JOIN Parts p ON p.pid = pm.pid WHERE pmid IN (SELECT defaultPmid FROM Parts WHERE sid = ?) ORDER BY p.position DESC;',
        [sid]
      )
      return defaultPartMeta
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  }
}
