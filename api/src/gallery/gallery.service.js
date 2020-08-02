const { createCanvas, loadImage } = require('canvas')
const sharp = require('sharp')

const metaService = require('../partMeta/partMeta.service')
const shoeService = require('../shoes/shoes.service')
const shadowService = require('../shadows/shadows.services')
const watermarkService = require('../watermarks/watermarks.services')

const pool = require('../utils/connection')

const Errors = require('../utils/errors')

module.exports = {
  // add a new entry in teh gallery
  add: async ({ uid, name }) => {
    try {
      const newEntry = await pool.query(
        'INSERT INTO Gallery (uid, name, created) VALUES (?, ?, NOW()); SELECT g.*, u.name AS user FROM Gallery g JOIN Users u ON g.uid = u.uid WHERE gid = LAST_INSERT_ID();',
        [uid, name]
      )

      // if the new entry isn't null
      if (!newEntry[1][0]) {
        throw new Error('The image was not added to the gallery correctly.')
      }

      return newEntry[1][0]
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // create a gallery image
  createImage: async ({ pmids, sid }) => {
    // how wide do you want the shoe to be on the final picture
    const shoeWidth = 2000
    const offsetY = -250

    // get the partMeta information posted to the backend
    const partMeta = await metaService.getMany(pmids)
    if (partMeta.length !== pmids.length) {
      throw new Error('Cannot find associated partMeta.')
    }

    // get the shoe based on the posted info
    const shoe = await shoeService.get(sid)
    if (!shoe) {
      throw new Error('Could not find associated shoe.')
    }

    // get the shadow based on the posted information
    const shadow = await shadowService.getByShoe(sid)
    if (!shadow) {
      throw new Error('Could not find associated shadow.')
    }

    // get the watermark based on the posted information
    const watermark = await watermarkService.getByShoe(sid)

    // load in the background image
    const background = await loadImage(
      `https://${process.env.BUCKET}.${process.env.CDN}/static/background.png`
    )

    // create the canvas and get the context
    const canvas = createCanvas(background.width, background.height)
    const ctx = canvas.getContext('2d')

    // draw the background
    ctx.drawImage(background, 0, 0)

    // load in the shoe svg
    const svg = await loadImage(
      `https://${process.env.BUCKET}.${process.env.CDN}/${shoe.path}`
    )

    // use the svg to calculate the center of the shoe
    const centerX = canvas.width / 2 - shoeWidth / 2
    const centerY =
      canvas.height / 2 - (svg.height * (shoeWidth / svg.width)) / 2 + offsetY
    const scale = shoeWidth / process.env.DEFAULT_SHOE_WIDTH

    // load and draw the shadow
    const shadowImg = await loadImage(
      `https://${process.env.BUCKET}.${process.env.CDN}/${shadow.path}`
    )
    ctx.drawImage(
      shadowImg,
      centerX + shadow.x * scale,
      centerY + shadow.y * scale,
      shadow.width * scale,
      shadowImg.height * (shadow.width / shadowImg.width) * scale // keep the aspect ratio the same)
    )
    // draw the part meta's
    // eslint-disable-next-line no-restricted-syntax
    for (const meta of partMeta) {
      // eslint-disable-next-line no-await-in-loop
      const metaImg = await loadImage(
        `https://${process.env.BUCKET}.${process.env.CDN}/${meta.path}`
      )
      ctx.drawImage(
        metaImg,
        centerX + meta.x * scale,
        centerY + meta.y * scale,
        meta.width * scale,
        metaImg.height * (meta.width / metaImg.width) * scale // keep the aspect ratio the same
      )
    }

    if (watermark) {
      // load and draw the watermark
      const watermarkImg = await loadImage(
        `https://${process.env.BUCKET}.${process.env.CDN}/${watermark.path}`
      )

      // change the opacity
      ctx.globalAlpha = 0.5

      ctx.drawImage(
        watermarkImg,
        centerX + watermark.x * scale,
        centerY + watermark.y * scale,
        watermark.width * scale,
        watermarkImg.height * (watermark.width / watermarkImg.width) * scale // keep the aspect ratio the same)
      )
    }

    const image = canvas.toBuffer('image/png')

    // the image uploaded to the cloud should be lower resolution than the downloaded image
    const resizeScale = 700 / background.width
    const resizedImage = await sharp(image)
      .resize(background.width * resizeScale, background.height * resizeScale)
      .toBuffer()

    // convert to a downloadable object and send to the client
    const dataUrl = canvas.toDataURL('image/png')

    return { image: resizedImage, dataUrl }
  },

  // edit an existing image's path by gid
  editPath: async (gid, path) => {
    try {
      // apply edit to the image
      await pool.query('UPDATE Gallery SET path = ? WHERE gid = ?;', [
        path,
        gid
      ])

      return
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // delete an existing image by gid
  delete: async (gid) => {
    try {
      // apply deletion to the gallery table
      const deletedPath = await pool.query(
        'SELECT path FROM Gallery WHERE gid = ?; DELETE FROM Gallery WHERE gid = ?;',
        [gid, gid]
      )

      // if the image path is not defined
      if (!deletedPath[0][0].path) {
        throw new Error('The image was not deleted successfully.')
      }

      return deletedPath[0][0].path
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // get the gallery
  get: async (limit) => {
    try {
      const gallery = await pool.query(
        'SELECT g.*, u.name AS user FROM Gallery g JOIN Users u ON g.uid = u.uid ORDER BY created DESC LIMIT ?;',
        [limit]
      )
      return gallery
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // get the admin version of the gallery
  getAdmin: async (limit) => {
    try {
      const gallery = await pool.query(
        'SELECT g.*, u.name AS user, u.email AS email FROM Gallery g JOIN Users u ON g.uid = u.uid ORDER BY created DESC LIMIT ?;',
        [limit]
      )
      return gallery
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  }
}
