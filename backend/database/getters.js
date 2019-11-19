const pool = require('./database')
const Errors = require('../utils/errors')

module.exports = {
  // get the admin with a specific email
  getAdminByEmail: async (email) => {
    // check that an email is passed into the function
    if (email) {
      try {
        const admin = await pool.query(
          'SELECT * FROM Admins WHERE email = ?;',
          [email]
        )

        // if the admin doesn't exist throw an error
        if (!admin[0]) {
          throw new Error('There is no admin with that email.')
        }
        return admin[0]
      } catch (err) {
        throw new Errors.InternalServerError(err.message)
      }
    } else {
      throw new Errors.InternalServerError('Cannot get admin with no username.')
    }
  },

  // get the admin with a specific login token
  getAdminByToken: async (token) => {
    // check that a token is passed into the function
    if (token) {
      try {
        const admin = await pool.query(
          'SELECT * FROM Admins WHERE token = ?;',
          [token]
        )

        // if the admin doesn't exist, throw an error
        if (!admin[0]) {
          throw new Error('There is no admin with that email.')
        }
        return admin[0]
      } catch (err) {
        throw new Errors.InternalServerError(
          'The google token used to login is not valid'
        )
      }
    } else {
      throw new Errors.InternalServerError(
        'Cannot get admin because no token was provided'
      )
    }
  },

  // get all of the options
  getOptions: async () => {
    try {
      const options = await pool.query(
        'SELECT * FROM Options ORDER BY row ASC, position ASC;'
      )
      return options
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // get all of the options associated with a pid
  getOptionsByPid: async (pid) => {
    try {
      const options = await pool.query(
        'SELECT * FROM Options WHERE oid IN (SELECT oid FROM PartMeta WHERE pid = ?) ORDER BY row ASC, position ASC;',
        [pid]
      )
      return options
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
  },

  // get all of the availible shoes
  getAvailableShoes: async () => {
    try {
      const shoes = await pool.query('SELECT * FROM Shoes WHERE isReady = 1;')
      return shoes
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // get a a specific part by pid
  getPart: async (pid) => {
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

  // get all part related to a sid
  getPartsBySid: async (sid, isFinished = 1) => {
    try {
      const parts = await pool.query(
        'SELECT * FROM Parts WHERE sid = ? AND isFinished = ?;',
        [sid, isFinished]
      )
      return parts
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // get all part meta by a part id
  getPartMetaByPid: async (pid) => {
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
  getDefaultPartMetaByPid: async (pid) => {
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
  getDefaultPartMetaBySid: async (sid) => {
    try {
      const defaultPartMeta = await pool.query(
        'SELECT pm.*, p.htmlId FROM PartMeta pm JOIN Parts p ON p.pid = pm.pid WHERE pmid IN (SELECT defaultPmid FROM Parts WHERE sid = ?);',
        [sid]
      )
      return defaultPartMeta
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // get a specific part meta by pmid
  getPartMeta: async (pmid) => {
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
  getPartMetaByKeys: async ({ pid, oid }) => {
    try {
      const partMeta = await pool.query(
        'SELECT pm.*, p.htmlId FROM PartMeta pm JOIN Parts p ON p.pid = pm.pid WHERE pm.pid = ? AND pm.oid = ?;',
        [pid, oid]
      )
      return partMeta[0]
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  }
}
