const { default: mongoose } = require('mongoose');
require('dotenv').config();
const userModel = require('../models/user.model')
const jwt = require('jsonwebtoken')
const bcrypt = require('bcryptjs')



async function registerUser(req,res) {
    const {username, email, password, role = "user"} = req.body;

    const isUserAlreadyExists = await userModel.findOne({
        $or: [//checks whther anyone of the fields values exist or not
            {username},
            {email}
        ]
    })

    if(isUserAlreadyExists){
        return res.status(409).json({message: "user already exist"})
    }

    const hash = await bcrypt.hash(password, 10)

    const user = await userModel.create({
        username,
        email,
        password: hash,
        role
    })

    const token = jwt.sign({//requires one unique value atleast
        id: user._id,//unique
        role: user.role,//is common
    }, process.env.JWT_SECRET)

    res.cookie('token', token)

    res.status(201).json({
        message: "user created sucessfully",
        token: token,
        user: user
    })

}

async function loginUser(req,res) {
    const {username, email, password} = req.body;

    if ((!username && !email) || !password) {
        return res.status(400).json({
            message: "username or email and password are required",
        })
    }

    const user = await userModel.findOne({
        $or: [//this will check whteher the username exist or the email for that username exist
            {username},
            {email}
        ]
    })

    if (!user) {
        return res.status(401).json({
            message: "Invalid credentials",
        })
    }

    const isPasswordValid = await bcrypt.compare(password, user.password)
    
    if(!isPasswordValid){
        return res.status(401).json({
            message: "Invalid credentials",
        })
    }


    const token = jwt.sign({
        id: user._id,
        role: user.role,//we keep the role so that we know that the token contains the users role(thus stopping them from accessing restricted endpoints)
    }, process.env.JWT_SECRET);

    res.cookie("token", token);

    res.status(200).json({
        message:"user logged in sucessfully",
        user:{
            id: user._id,
            username: user.username,
            email: user.email,
            role: user.role,
        }
    })
}

async function logoutUser(req,res){
    res.clearCookie("token");
    res.status(200).json({message: "User logged out sucessfully!"})
}

module.exports = {registerUser, loginUser, logoutUser}