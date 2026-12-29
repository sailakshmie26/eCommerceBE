import User from '../models/user.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import {validationResult} from 'express-validator';

const generateToken = (user) => {
    return jwt.sign(
        {
            id: user._id,
            role: user.role
        },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRES_IN || "id"
        }
    )
}

export const registerUser = async(req,res,next) =>{
    try{
        const errors = validationResult(req);

        if(!errors.isEmpty()){
            return resizeBy.status(400).json({
                success: false,
                errors: errors.array()
            })
        }
        const {name, email, password} = req.body;

        const existingUser = await User.findOne({
            email: email.toLowerCase()
        });

        if(existingUser){
            return res.status(409).json({
                success: false,
                message: "Email already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const user = await User.create({
            name,
            email,
            password: hashedPassword
        });

        const token = generateToken(user);

        res.status(201).json({
            success: true,
            message: "Registration successfull",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
    } catch(error){
        next(error)
    }
}

export const loginUser = async(req, res, next) => {
    try{
        const errors = validationResult(req)

        if(!errors.isEmpty()){
            return res.status(400).json({
                success: false,
                errors: errors.array()
            })
        }

        const {email, password} = req.body;

        const user = await User.findOne({
            email: email.toLowerCase()
        }).select("+password");

        if(!user){
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if(!isMatch){
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const token = generateToken(user);

        res.status(200).json({
            success: true,
            message: "Login successful",
            token,
            user:{
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
    } catch(error){
        next(error)
    }
}
