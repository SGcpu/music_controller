const express = require('express');
const ConnectDB = require('./db/db');
const cookieParser = require('cookie-parser')
const authRoutes = require('./routes/auth.routes')
const musicRoutes = require('./routes/music.routes')




const app = express()
ConnectDB();
app.use(express.json())
app.use(cookieParser())
app.use('/api/auth', authRoutes)
app.use('/api/music', musicRoutes)

module.exports = app;

