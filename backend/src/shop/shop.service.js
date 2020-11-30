const pool = require('../utils/connection')
const Errors = require('../utils/errors')

module.exports = {
  // add a new shop item to the database
  create: async ({ name, price }) => {
    try {
      const newShopItem = await pool.query(
        'INSERT INTO Shop (name, price) VALUES (?, ?); SELECT * FROM Shop WHERE shoid = LAST_INSERT_ID();',
        [name, price]
      )
      // if the the new shop item isn't null
      if (!newShopItem[1][0]) {
        throw new Error('The shoe was not added correctly.')
      }

      return newShopItem[1][0]
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // edit a shop item
  edit: async ({ shoid, name, price }) => {
    try {
      const editedShopItem = await pool.query(
        'UPDATE Shop SET name = ?, price = ? WHERE shoid = ?; SELECT * FROM Shop WHERE shoid = ?;',
        [name, price, shoid, shoid]
      )

      if (!editedShopItem[1][0]) {
        throw new Error('The shop item was not edited correctly.')
      }

      return editedShopItem[1][0]
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // edit an existing shop item's path by shoid
  editPath: async (shoid, path) => {
    try {
      // apply edit to shop table
      await pool.query('UPDATE Shop SET path = ? WHERE shoid = ?;', [
        path,
        shoid
      ])

      return
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // delete an existing shop item by shoid
  delete: async (shoid) => {
    try {
      // apply deletion to the shop table
      const deletedPath = await pool.query(
        'SELECT path FROM Shop WHERE shoid = ?; DELETE FROM Shop WHERE shoid = ?;',
        [shoid, shoid]
      )

      // if the path is not defined
      if (!deletedPath[0][0].path) {
        throw new Error('Shop item was not deleted successfully.')
      }

      return deletedPath[0][0].path
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // get a specific shop item
  get: async (shoid) => {
    try {
      const shopItem = await pool.query('SELECT * FROM Shop WHERE shoid = ?;', [
        shoid
      ])
      return shopItem[0]
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // get the entire shop
  getAll: async () => {
    try {
      const shop = await pool.query('SELECT * FROM Shop;')
      return shop
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  }
}
