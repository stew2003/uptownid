const pool = require('../utils/connection')
const Errors = require('../utils/errors')

module.exports = {
  // add a new shoe to the database
  create: async ({ strictName, friendlyName, price }) => {
    try {
      const newShoe = await pool.query(
        'INSERT INTO Shoes (strictName, friendlyName, price) VALUES (?, ?, ?); SELECT * FROM Shoes WHERE sid = LAST_INSERT_ID();',
        [strictName, friendlyName, price]
      )
      // if the the new shoe isn't null
      if (!newShoe[1][0]) {
        throw new Error('The shoe was not added correctly.')
      }

      return newShoe[1][0]
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // edit a shoe
  edit: async ({
    sid,
    strictName,
    friendlyName,
    price,
    isReady,
    isPurchasable
  }) => {
    try {
      const editedShoe = await pool.query(
        'UPDATE Shoes SET strictName = ?, friendlyName = ?, price = ?, isReady = ?, isPurchasable =? WHERE sid = ?; SELECT * FROM Shoes WHERE sid = ?;',
        [strictName, friendlyName, price, isReady, isPurchasable, sid, sid]
      )

      if (!editedShoe[1][0]) {
        throw new Error('The shoe was not edited correctly.')
      }

      return editedShoe[1][0]
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // edit an existing shoe's path by sid
  editPath: async (sid, path) => {
    try {
      // apply edit to  shoes table
      await pool.query('UPDATE Shoes SET path = ? WHERE sid = ?;', [path, sid])

      return
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // delete an existing shoe by sid
  delete: async (sid) => {
    try {
      // apply deletion to options table
      const deletedPath = await pool.query(
        'SELECT path FROM Shoes WHERE sid = ?; DELETE FROM Shoes WHERE sid = ?;',
        [sid, sid]
      )

      // if the svg path is not defined
      if (!deletedPath[0][0].path) {
        throw new Error('Shoe was not deleted succesfully.')
      }

      return deletedPath[0][0].path
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // get a specific shoe
  get: async (sid) => {
    try {
      const shoe = await pool.query('SELECT * FROM Shoes WHERE sid = ?;', [sid])
      return shoe[0]
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // get all of the shoes
  getAll: async () => {
    try {
      const shoes = await pool.query('SELECT * FROM Shoes;')
      return shoes
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // get all of the availible shoes
  getAvailable: async () => {
    try {
      const shoes = await pool.query(
        'SELECT sid, friendlyName, path, price FROM Shoes WHERE isReady = 1;'
      )
      return shoes
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  }
}
