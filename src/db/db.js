const mongoose = require('mongoose')
require('dotenv').config()

async function ConnectDB() {
    try{
        await mongoose.connect(process.env.DATABASE_URI);
        console.log('Connected to DB')
    }
    catch(error){
        console.log(`DB Error ${error}`)
    }
}

module.exports = ConnectDB