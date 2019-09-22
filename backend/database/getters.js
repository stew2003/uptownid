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

  // get all of the colors
  getColors: async () => {
    try {
      const colors = await pool.query('SELECT * FROM Colors;')
      return colors
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // get all of the materials
  getMaterials: async () => {
    try {
      const materials = await pool.query('SELECT * FROM Materials;')
      return materials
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
        [pid]
      )
      return defaultPartMeta[0]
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
  }
}
