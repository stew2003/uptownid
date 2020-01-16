require('dotenv').config()

const express = require('express')
const bodyParser = require('body-parser')
const cookieParser = require('cookie-parser')
const cors = require('cors')

const adminRoutes = require('./routes/admins')
const ringRoutes = require('./routes/rings')
const optionRoutes = require('./routes/options')
const shoeRoutes = require('./routes/shoes')
const partRoutes = require('./routes/parts')
const partMetaRoutes = require('./routes/partMeta')
const authRoutes = require('./routes/auths')
const shadowRoutes = require('./routes/shadows')

const app = express()

// configure cors
app.use(cors())

// configure the static directory
app.use('/static', express.static('static'))

// get body parser ready
app.use(bodyParser.urlencoded({ extended: true }))
app.use(bodyParser.json())

// configure the session
app.use(cookieParser())

// configure the router
app.use('/', adminRoutes)
app.use('/', ringRoutes)
app.use('/', optionRoutes)
app.use('/', shoeRoutes)
app.use('/', partRoutes)
app.use('/', partMetaRoutes)
app.use('/', shadowRoutes)
app.use('/', authRoutes)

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
