const pool = require('../utils/connection')
const Errors = require('../utils/errors')

module.exports = {
  // find the total cost of a shoe based on a sif and pmids
  total: async ({ sid, pmids }) => {
    try {
      const metaTotal = await pool.query(
        'SELECT SUM(price) FROM PartMeta WHERE pmid IN (?);',
        [pmids]
      )
      const shoePrice = await pool.query(
        'SELECT price FROM Shoes WHERE sid = ?;',
        [sid]
      )

      console.log(metaTotal)
      console.log(shoePrice)
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  }
}
