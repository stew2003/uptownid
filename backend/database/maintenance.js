const pool = require('./database')
const Errors = require('../utils/errors')

module.exports = {
  // set an admin token by uid
  setAdminToken: async (uid, token) => {
    try {
      await pool.query('UPDATE Admins SET token = ? WHERE uid = ?;', [
        token,
        uid
      ])
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },
  // add a new color to the database
  newColor: async ({ strictName, friendlyName }) => {
    try {
      const newColor = await pool.query(
        'INSERT INTO Colors (strictName, friendlyName) VALUES (?,?); SELECT * FROM Colors WHERE cid = LAST_INSERT_ID();',
        [strictName, friendlyName]
      )
      // if the new_color isn't null
      if (!newColor[1][0]) {
        throw new Errors.InternalServerError(
          'The color was not added correctly.'
        )
      }

      return newColor[1][0]
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // remove an existing color by UID
  removeColor: async (cid) => {
    try {
      // apply deletion to colors table
      const queryRes = await pool.query(
        'SELECT iconPath FROM Colors WHERE cid = ?; DELETE FROM Colors WHERE cid = ?;',
        [cid, cid]
      )

      // if the iconPath is not defined
      if (!queryRes[0][0].iconPath) {
        throw new Error('Color was not deleted succesfully.')
      }

      return queryRes[0][0].iconPath
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // edit an existing color's path by cid
  editColorPath: async (cid, iconPath) => {
    try {
      // apply edit to colors table
      await pool.query('UPDATE Colors SET iconPath = ? WHERE cid = ?;', [
        iconPath,
        cid
      ])
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // add a new material to the database
  newMaterial: async ({ strictName, friendlyName }) => {
    try {
      const newMaterial = await pool.query(
        'INSERT INTO Materials (strictName, friendlyName) VALUES (?,?); SELECT * FROM Materials WHERE mid = LAST_INSERT_ID();',
        [strictName, friendlyName]
      )
      // if the new_color isn't null
      if (!newMaterial[1][0]) {
        throw new Error('The material was not added correctly.')
      }

      return newMaterial[1][0]
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // remove an existing material by UID
  removeMaterial: async (mid) => {
    try {
      // apply deletion to colors table
      const queryRes = await pool.query(
        'SELECT iconPath FROM Materials WHERE mid = ?; DELETE FROM Materials WHERE mid = ?;',
        [mid, mid]
      )

      // if the icon path is not defined
      if (!queryRes[0][0].iconPath) {
        throw new Error('Material was not deleted succesfully.')
      }

      return queryRes[0][0].iconPath
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // edit an existing material's path by mid
  editMaterialPath: async (mid, iconPath) => {
    try {
      // apply edit to colors table
      await pool.query('UPDATE Materials SET iconPath = ? WHERE mid = ?;', [
        iconPath,
        mid
      ])
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // add a new shoe to the database
  newShoe: async ({ strictName, friendlyName }) => {
    try {
      const newShoe = await pool.query(
        'INSERT INTO Shoes (strictName, friendlyName) VALUES (?,?); SELECT * FROM Shoes WHERE sid = LAST_INSERT_ID();',
        [strictName, friendlyName]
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

  editShoe: async ({ sid, strictName, friendlyName, isReady }) => {
    try {
      const editedShoe = await pool.query(
        'UPDATE Shoes SET strictName = ?, friendlyName = ?, isReady = ? WHERE sid = ?; SELECT * FROM Shoes WHERE sid = ?;',
        [strictName, friendlyName, isReady, sid, sid]
      )

      if (!editedShoe[1][0]) {
        throw new Error('The shoe was not edited correctly.')
      }

      return editedShoe[1][0]
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // remove an existing shoe by UID
  removeShoe: async (sid) => {
    try {
      // apply deletion to colors table
      const queryRes = await pool.query(
        'SELECT svgPath FROM Shoes WHERE sid = ?; DELETE FROM Shoes WHERE sid = ?;',
        [sid, sid]
      )

      // if the svg path is not defined
      if (!queryRes[0][0].svgPath) {
        throw new Error('Shoe was not deleted succesfully.')
      }

      return queryRes[0][0].svgPath
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // edit an existing shoe's path by sid
  editShoePath: async (sid, svgPath) => {
    try {
      // apply edit to  shoes table
      await pool.query('UPDATE Shoes SET svgPath = ? WHERE sid = ?;', [
        svgPath,
        sid
      ])

      return
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // add a new part
  newPart: async ({ sid, htmlId, strictName, friendlyName }) => {
    try {
      const newPart = await pool.query(
        'INSERT INTO Parts (sid, htmlId, strictName, friendlyName) VALUES (?, ?, ?,?); SELECT * FROM Parts WHERE pid = LAST_INSERT_ID()',
        [sid, htmlId, strictName, friendlyName]
      )
      // if the new part does not exist
      if (!newPart[1][0]) {
        throw new Error('The part was not added correctly.')
      }

      return newPart[1][0]
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  editPart: async ({ pid, strictName, friendlyName, defaultPmid }) => {
    try {
      const editedPart = await pool.query(
        'UPDATE Parts SET strictName = ?, friendlyName = ?, defaultPmid = ?, isFinished = 1 WHERE pid = ?; SELECT * FROM Parts WHERE pid = ?;',
        [strictName, friendlyName, defaultPmid, pid, pid]
      )
      // if the new part does not exist
      if (!editedPart[1][0]) {
        throw new Error('The part was not edited correctly.')
      }

      return editedPart[1][0]
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // add a new part meta
  newPartMeta: async ({ pid, cid, mid, imgX, imgY, imgWidth, price }) => {
    try {
      const newPartMeta = await pool.query(
        'INSERT INTO PartMeta (pid, cid, mid, imgX, imgY, imgWidth, price) VALUES (?,?,?,?,?,?,?); SELECT pm.*, p.sid AS sid FROM PartMeta pm JOIN Parts p ON pm.pid = p.pid WHERE pmid = LAST_INSERT_ID();',
        [pid, cid, mid, imgX, imgY, imgWidth, price]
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
  editPartMeta: async ({ pmid, imgX, imgY, imgWidth, price }) => {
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
  editPartMetaPath: async (pmid, imgPath) => {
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
  removePartMeta: async (pmid) => {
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
  }
}
