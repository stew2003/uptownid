const pool = require('./database')
const Errors = require('../utils/errors')

module.exports = {
  // add a new color to the database
  newColor: async (strictName, friendlyName, iconPath) => {
    if (strictName && friendlyName) {
      try {
        const newColor = await pool.query(
          'INSERT INTO Colors (strictName, friendlyName, iconPath) VALUES (?,?,?); SELECT * FROM Colors WHERE cid = LAST_INSERT_ID();',
          [strictName, friendlyName, iconPath]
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
    } else {
      throw new Errors.InternalServerError(
        'Please fill out all required fields.'
      )
    }
  },

  // remove an existing color by UID
  removeColor: async (cid) => {
    // ensure color UID given
    if (cid) {
      // apply deletion to colors table
      const queryRes = await pool.query(
        'SELECT iconPath FROM Colors WHERE cid = ?; DELETE FROM Colors WHERE cid = ?;',
        [cid, cid]
      )

      // return status based on OkPacket
      if (!queryRes[1] || !queryRes[0][0].iconPath) {
        throw new Errors.InternalServerError(
          'Color was not deleted succesfully.'
        )
      }

      return queryRes[0][0].iconPath
    }
    throw new Errors.InternalServerError(
      'Please indicate a UID for the color to remove.'
    )
  },

  // edit an existing color's path by cid
  editColorPath: async (cid, iconPath) => {
    // emsure cid and icon_path given
    if (cid && iconPath) {
      // apply edit to colors table
      const queryRes = await pool.query(
        'UPDATE Colors SET iconPath = ? WHERE cid = ?;',
        [iconPath, cid]
      )

      // return status based on OkPacket
      if (!queryRes) {
        throw new Errors.InternalServerError(
          'Color icon path not updated correctly.'
        )
      }
    } else {
      throw new Errors.InternalServerError(
        'Please indicate a UID for the color and icon path for the icon'
      )
    }
  },

  // add a new material to the database
  newMaterial: async (strictName, friendlyName, iconPath) => {
    if (strictName && friendlyName) {
      try {
        const newMaterial = await pool.query(
          'INSERT INTO Materials (strictName, friendlyName, iconPath) VALUES (?,?,?); SELECT * FROM Materials WHERE mid = LAST_INSERT_ID();',
          [strictName, friendlyName, iconPath]
        )
        // if the new_color isn't null
        if (!newMaterial[1][0]) {
          throw new Errors.InternalServerError(
            'The material was not added correctly.'
          )
        }

        return newMaterial[1][0]
      } catch (err) {
        throw new Errors.InternalServerError(err.message)
      }
    } else {
      throw new Errors.InternalServerError(
        'Please fill out all required fields.'
      )
    }
  },

  // remove an existing material by UID
  removeMaterial: async (mid) => {
    // ensure color UID given
    if (mid) {
      // apply deletion to colors table
      const queryRes = await pool.query(
        'SELECT iconPath FROM Materials WHERE mid = ?; DELETE FROM Materials WHERE mid = ?;',
        [mid, mid]
      )

      // return status based on OkPacket
      if (!queryRes[1] || !queryRes[0][0].iconPath) {
        throw new Errors.InternalServerError(
          'Material was not deleted succesfully.'
        )
      }

      return queryRes[0][0].iconPath
    }
    throw new Errors.InternalServerError(
      'Please indicate a UID for the material to remove.'
    )
  },

  // edit an existing material's path by mid
  editMaterialPath: async (mid, iconPath) => {
    // emsure cid and icon_path given
    if (mid && iconPath) {
      // apply edit to colors table
      const queryRes = await pool.query(
        'UPDATE Materials SET iconPath = ? WHERE mid = ?;',
        [iconPath, mid]
      )

      // return status based on OkPacket
      if (!queryRes) {
        throw new Errors.InternalServerError(
          'Material icon path not updated correctly.'
        )
      }

      return
    }
    throw new Errors.InternalServerError(
      'Please indicate a UID for the material and icon path for the icon'
    )
  },

  // add a new shoe to the database
  newShoe: async (strictName, friendlyName, svgPath) => {
    if (strictName && friendlyName) {
      try {
        const newShoe = await pool.query(
          'INSERT INTO Shoes (strictName, friendlyName, svgPath) VALUES (?,?,?); SELECT * FROM Shoes WHERE sid = LAST_INSERT_ID();',
          [strictName, friendlyName, svgPath]
        )
        // if the new_color isn't null
        if (!newShoe[1][0]) {
          throw new Errors.InternalServerError(
            'The shoe was not added correctly.'
          )
        }

        return newShoe[1][0]
      } catch (err) {
        throw new Errors.InternalServerError(err.message)
      }
    } else {
      throw new Errors.InternalServerError(
        'Please fill out all required fields.'
      )
    }
  },

  // remove an existing shoe by UID
  removeShoe: async (sid) => {
    // ensure shoe UID given
    if (sid) {
      // apply deletion to colors table
      const queryRes = await pool.query(
        'SELECT svgPath FROM Shoes WHERE sid = ?; DELETE FROM Shoes WHERE sid = ?;',
        [sid, sid]
      )

      // return status based on OkPacket
      if (!queryRes[1] || !queryRes[0][0].svgPath) {
        throw new Errors.InternalServerError(
          'Shoe was not deleted succesfully.'
        )
      }

      return queryRes[0][0].svgPath
    }
    throw new Errors.InternalServerError(
      'Please indicate a UID for the shoe to remove.'
    )
  },

  // edit an existing shoe's path by sid
  editShoePath: async (sid, svgPath) => {
    // emsure sid and svg_path given
    if (sid && svgPath) {
      // apply edit to  shoes table
      const queryRes = await pool.query(
        'UPDATE Shoes SET svgPath = ? WHERE sid = ?;',
        [svgPath, sid]
      )

      // return status based on OkPacket
      if (!queryRes) {
        throw new Errors.InternalServerError(
          'Shoe svg path not updated correctly.'
        )
      }

      return
    }
    throw new Errors.InternalServerError(
      'Please indicate a UID for the shoe and svg path for the svg'
    )
  },

  // add a new part
  newPart: async (
    shoeId,
    partId,
    strictName,
    friendlyName,
    defaultColor,
    defaultMaterial,
    defaultX,
    defaultY,
    defaultWidth
  ) => {
    if (
      shoeId &&
      partId &&
      strictName &&
      friendlyName &&
      defaultColor &&
      defaultMaterial &&
      defaultX &&
      defaultY &&
      defaultWidth
    ) {
      const newPart = await pool.query(
        'INSERT INTO Parts (shoeId, partId, strictName, friendlyName, defaultColor, defaultMaterial, defaultX, defaultY, defaultWidth) VALUES (?,?,?,?,?,?,?,?,?); SELECT * FROM Parts WHERE shoeId=? AND partId=?;',
        [
          shoeId,
          partId,
          strictName,
          friendlyName,
          defaultColor,
          defaultMaterial,
          defaultX,
          defaultY,
          defaultWidth,
          shoeId,
          partId
        ]
      )
      // if the new part does indeed exist
      if (!newPart[1][0]) {
        throw new Errors.InternalServerError(
          'The part was not added correctly.'
        )
      }

      return newPart[1][0]
    }
    throw new Errors.InternalServerError('Please fill out all required fields.')
  },

  // add a new part meta
  newPartMeta: async (
    shoeId,
    partId,
    colorId,
    materialId,
    imgX,
    imgY,
    imgWidth,
    price,
    imgPath
  ) => {
    if (
      shoeId &&
      partId &&
      colorId &&
      materialId &&
      imgX &&
      imgY &&
      imgWidth &&
      price
    ) {
      const newPartMeta = await pool.query(
        'INSERT INTO PartMeta (shoeId, partId, colorId, materialId, imgX, imgY, imgWidth, price, imgPath) VALUES (?,?,?,?,?,?,?,?,?); SELECT * FROM PartMeta WHERE metaId = LAST_INSERT_ID();',
        [
          shoeId,
          partId,
          colorId,
          materialId,
          imgX,
          imgY,
          imgWidth,
          price,
          imgPath
        ]
      )

      if (!newPartMeta[1][0]) {
        throw new Errors.InternalServerError(
          'The part meta was not added correctly.'
        )
      }

      return newPartMeta[1][0]
    }
    throw new Errors.InternalServerError('Please fill out all required fields')
  },

  // edit the img_path attribute of a part_meta
  editPartMetaPath: async (metaId, imgPath) => {
    // ensure that meta_id and img_path are given
    if (metaId && imgPath) {
      // apply edit within the part_meta table
      const queryRes = await pool.query(
        'UPDATE PartMeta SET imgPath = ? WHERE metaId = ?;',
        [imgPath, metaId]
      )

      // return status baes on OkPackets
      if (!queryRes) {
        throw new Errors.InternalServerError(
          'Part meta image path not update correctly.'
        )
      }
    } else {
      throw new Errors.InternalServerError(
        'Please fill out all required fields'
      )
    }
  }
}
