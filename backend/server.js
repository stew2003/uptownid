const express = require('express')
const bodyParser = require('body-parser')
const cookieParser = require('cookie-parser')
const session = require('cookie-session')
const cors = require('cors')
const uploadRoutes = require('./routes/uploads')
const deleteRoutes = require('./routes/deletions')
const getRoutes = require('./routes/gets')
const authRoutes = require('./routes/auths')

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
app.use(
  session({
    secret: process.env.SESSION_SECRET,
    name: 'session',
    resave: true,
    saveUninitialized: true
  })
)

// configure the router
app.use('/api/v1/upload', uploadRoutes)
app.use('/api/v1/delete', deleteRoutes)
app.use('/api/v1/get', getRoutes)
app.use('/api/v1/auth', authRoutes)

// create an error middleware!
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  res.status(err.status).send({ error: err, message: err.message })
})

app.listen(process.env.PORT, process.env.HOST, () => {
  console.log(
    `Backend api for UptownIDLab listening on ${process.env.HOST}:${process.env.PORT}`
  )
})
