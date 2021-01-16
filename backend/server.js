require('dotenv').config()

const express = require('express')
const bodyParser = require('body-parser')
const cors = require('cors')
const routes = require('./src/routes')

const app = express()

// configure cors
app.use(
  cors({
    origin: (origin, callback) => {
      console.log(origin)
      callback('https://uptownidlab.com')
    }
  })
)

// configure the static directory
app.use('/static', express.static('static'))

// get body parser ready
app.use(
  bodyParser.json({
    limit: '5mb',
    // We need the raw body to verify webhook signatures.
    // Let's compute it only when hitting the Stripe webhook endpoint.
    verify: (req, res, buf) => {
      if (req.originalUrl.startsWith('/payments/webhook')) {
        req.rawBody = buf.toString()
      }
    }
  })
)

app.use(bodyParser.urlencoded({ extended: true, limit: '5mb' }))

// configure the router
app.use('/', routes)

// create an error middleware!
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err)
  res.status(err.status).send({ error: err, message: err.message })
})

app.listen(process.env.PORT, process.env.HOST, () => {
  console.log(
    `Backend api for UptownIDLab listening on ${process.env.HOST}:${process.env.PORT}`
  )
})
