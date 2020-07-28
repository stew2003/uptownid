const pool = require('../utils/connection')
const Errors = require('../utils/errors')

module.exports = {
  // find the total cost of a shoe based on a sif and pmids
  total: async ({ sid, pmids }) => {
    try {
      const metaTotal = await pool.query(
        'SELECT SUM(price) AS total FROM PartMeta WHERE pmid IN (?);',
        [pmids]
      )

      if (!metaTotal[0].total) {
        throw new Error('Could not calculate total.')
      }

      const shoePrice = await pool.query(
        'SELECT price FROM Shoes WHERE sid = ?;',
        [sid]
      )

      if (!shoePrice[0].price) {
        throw new Error('Could not calculate shoe price.')
      }

      const subtotal =
        parseInt(metaTotal[0].total, 10) + parseInt(shoePrice[0].price, 10)
      const shipping = 20
      const total = subtotal + shipping
      return { subtotal, shipping, total }
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  }
}
