const express = require('express')
const bodyParser = require('body-parser')
const cors = require('cors')

const config = require('./src/utils/config')
const routes = require('./src/routes')

const app = express()

// configure cors
app.use(cors({ origin: config.corsOrigin }))

// get body parser ready
app.use(bodyParser.json({ limit: '5mb' }))
app.use(bodyParser.urlencoded({ extended: true, limit: '5mb' }))

// configure the router
app.use('/', routes)

// create an error middleware!
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err)
  res.status(err.status).send({ error: err, message: err.message })
})

app.listen(config.port, config.HOST, () => {
  console.log(
    `Backend api for UptownIDLab listening on ${config.host}:${config.port}`
  )
})
