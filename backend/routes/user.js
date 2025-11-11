const express = require('express');
const zod = require('zod');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const { User, Account } = require('../db');
const JWT_SECRET = require('../config');
const dotenv=require('dotenv');
dotenv.config();

const router = express.Router();

const signUpBody = zod.object({
    username: zod.string(),
    password: zod.string().min(8),
    firstName: zod.string().min(1).max(50),
    lastName: zod.string().min(1).max(50)
});

const signInBody = zod.object({
    username: zod.string(),
    password: zod.string()
});

router.post('/signup', async (req, res) => {
    try {
        const { success } = signUpBody.safeParse(req.body);
        if (!success) {
            return res.status(400).json({ message: "Invalid inputs" });
        }

        const existingUser = await User.findOne({
            username: req.body.username
        });

        if (existingUser) {
            return res.status(409).json({
                message: "Email already taken"
            });
        }

        const hashedPassword = await bcrypt.hash(req.body.password, 10);

        const user = await User.create({
            username: req.body.username,
            password: hashedPassword,
            firstName: req.body.firstName,
            lastName: req.body.lastName
        });
        const userId=user._id;

        await Account.create({
            userId,
            balance:1+Math.random()*10000
        })

        const token = jwt.sign({ userId }, process.env.JWT_SECRET);

        res.status(201).json({
            message: "User created successfully",
            token: token
        });
    } catch (error) {
        console.log('Signup error:', error.message);
        res.status(500).json({ message: "Internal server error" });
    }
});

router.post('/signin', async (req, res) => {
    try {
        const { success } = signInBody.safeParse(req.body);
        if (!success) {
            return res.status(400).json({
                message: "Invalid inputs"
            });
        }

        const user = await User.findOne({
            username: req.body.username
        });

        if (!user) {
            return res.status(401).json({
                message: "Invalid credentials"
            });
        }

        const isValidPassword = await bcrypt.compare(req.body.password, user.password);

        if (!isValidPassword) {
            return res.status(401).json({
                message: "Invalid credentials"
            });
        }

        const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET);

        res.json({
            token: token
        });
    } catch (error) {
        console.error('Signin error:', error);
        res.status(500).json({ message: "Internal server error" });
    }
});

router.get('/bulk',async(req,res)=>{
    const filter=req.query.filter||"";
    const users=await User.find({
        $or:[{
            firstName:{
                "$regex":filter
            },lastName:{
                "$regex":filter                
            }
        }]
    })  
    res.json({
        user: users.map((user)=>({
            username:user.username,
            firstName:user.firstName,
            lastName:user.lastName,
            _id:user._id           
        }))
    })
})

module.exports = router;
