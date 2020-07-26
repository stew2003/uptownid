const express = require('express')

const { createCanvas, loadImage } = require('canvas')
const sharp = require('sharp')

const sys = require('../utils/system')
const auth = require('../middleware/auth')

const { validate } = require('../middleware/validator')
const schemas = require('./gallery.schemas')

const galleryService = require('./gallery.service')
const userService = require('../users/users.service')
const metaService = require('../partMeta/partMeta.service')
const shoeService = require('../shoes/shoes.service')
const shadowService = require('../shadows/shadows.services')
const watermarkService = require('../watermarks/watermarks.services')
const spaceService = require('../spaces/space.service')

const router = express.Router()

// handle request to get the gallery
router.get('/gallery', async (req, res, next) => {
  try {
    const limit = (req.query.page || 1) * 100
    res.send(await galleryService.get(limit))
  } catch (err) {
    next(err)
  }
})

// handle request to get admin gallery
router.get('/admin/gallery', auth.verifyToken, async (req, res, next) => {
  try {
    const limit = (req.query.page || 1) * 100
    res.send(await galleryService.getAdmin(limit))
  } catch (err) {
    next(err)
  }
})

// handle request to add an image to the gallery
router.post(
  '/gallery',
  validate('body', schemas.create),
  async (req, res, next) => {
    try {
      // how wide do you want the shoe to be on the final picture
      const shoeWidth = 2000
      const offsetY = -250

      // get the partMeta information posted to the backend
      const partMeta = await metaService.getMany(req.body.pmids)
      if (partMeta.length !== req.body.pmids.length) {
        throw new Error('Cannot find associated partMeta.')
      }

      // get the shoe based on the posted info
      const shoe = await shoeService.get(req.body.sid)
      if (!shoe) {
        throw new Error('Could not find associated shoe.')
      }

      // get the shadow based on the posted information
      const shadow = await shadowService.getByShoe(req.body.sid)
      if (!shadow) {
        throw new Error('Could not find associated shadow.')
      }

      // get the watermark based on the posted information
      const watermark = await watermarkService.getByShoe(req.body.sid)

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

      // create a new user if a user with the email doesn't already exist
      const newUser = await userService.add({
        name: req.body.userName,
        email: req.body.userEmail
      })

      // create a new entry in the gallery
      const newEntry = await galleryService.add({
        uid: newUser.uid,
        name: req.body.designName
      })

      // create the path to the image
      const path = `${sys.galleryPath}/gallery-${newEntry.gid}`

      // upload to the digital ocean psace
      await spaceService.upload({ data: resizedImage }, path)

      // set the path of the gallery entry to reflect its key on the space
      await galleryService.editPath(newEntry.gid, path)
      newEntry.path = path

      // convert to a downloadable object and send to the client
      const dataUrl = canvas.toDataURL('image/png')
      res.send(dataUrl)
    } catch (err) {
      next(err)
    }
  }
)

// handle request to remove an image from the gallery
router.delete(
  '/gallery',
  auth.verifyToken,
  validate('query', schemas.delete),
  async (req, res, next) => {
    try {
      // apply deletion
      const deletedPath = await galleryService.delete(req.query.gid)
      await spaceService.delete(deletedPath)
      res.send()
    } catch (err) {
      next(err)
    }
  }
)

module.exports = router
