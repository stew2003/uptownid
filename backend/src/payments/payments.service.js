const pool = require('../utils/connection')
const Errors = require('../utils/errors')

module.exports = {
  // find the total cost of a shoe based on a sid and pmids
  editorTotal: async ({ sid, pmids, localPickup, supplyingShoes }) => {
    try {
      const metaInfo = await pool.query(
        'SELECT pm.pmid, pm.oid, pm.pid, pm.price as metaPrice, p.defaultPmid as defaultPmid, r.price as ringPrice FROM PartMeta as pm JOIN Parts p ON pm.pid = p.pid JOIN Options o ON o.oid = pm.oid JOIN Rings r ON r.rid = o.rid WHERE pmid IN (?);',
        [pmids]
      )

      let metaTotal = 0
      let ringTotal = 0
      const colors = []
      metaInfo.forEach((meta) => {
        metaTotal += parseInt(meta.metaPrice, 10)

        if (!colors.includes(meta.oid) && meta.pmid !== meta.defaultPmid) {
          colors.push(meta.oid)
          ringTotal += meta.ringPrice
        }
      })

      const shoePrice = await pool.query(
        'SELECT price FROM Shoes WHERE sid = ?;',
        [sid]
      )

      if (!shoePrice[0].price) {
        throw new Error('Could not calculate shoe price.')
      }

      let subtotal = metaTotal + ringTotal + parseInt(shoePrice[0].price, 10)

      // HOLIDAY SALE
      // let subtotal = 150

      subtotal -= supplyingShoes ? 100 : 0

      const shipping = localPickup ? 0 : 20
      const total = subtotal + shipping
      return { subtotal, shipping, total }
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // find the total cost of a shoe from the shop
  shopTotal: async ({ shoid, localPickup, supplyingShoes }) => {
    const designPrice = await pool.query(
      'SELECT price FROM Shop WHERE shoid = ?;',
      [shoid]
    )

    if (!designPrice[0].price) {
      throw new Error('Could not calculate design price.')
    }

    let subtotal = parseInt(designPrice[0].price, 10)
    subtotal -= supplyingShoes ? 100 : 0

    const shipping = localPickup ? 0 : 20
    const total = subtotal + shipping
    return { subtotal, shipping, total }
  }
}
