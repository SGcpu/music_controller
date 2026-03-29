const musicModel = require('../models/music.model')
const jwt = require('jsonwebtoken')
const { uploadFile } = require('../services/storage.service')

async function createMusic(req,res){//while creating this endpoint logic we have to make sure that its accesses is only for artist
     
    const token = req.cookies?.token;

    if(!token){
        return res.status(401).json({
            message: "Unauthorized",
        })
    }

    let decoded;
    try{
        decoded = jwt.verify(token, process.env.JWT_SECRET);
        if(decoded.role !== "artist"){
            return res.status(403).json({
                message: "You don't have access to create a music"
            })
        }
    }catch(err){
        return res.status(401).json({
            message: `Unauthorized ${err?.message ?? err}`,
        })
    }

    const {title} = req.body;
    const file = req.file;

    if(!file){
        return res.status(400).json({
            message: "Music file is required",
        })
    }

    const result = await uploadFile(file.buffer.toString('base64'))

    const music = await musicModel.create({
        uri: result.url,
        title: title,
        artist: decoded.id,
    })

    return res.status(201).json({
        message: "created sucessfully",
        music: music
    })
}

module.exports = {createMusic}