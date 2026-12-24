import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const signToken = (id) =>{
    return jwt.sign({id}, process.env.JWT_SECRET, {expiresIn:'7d'});    
};

export const registerOwner = async (req, res) => {
    try{
        const {name, pgName, email, password} = req.body || {};
        if(!name || !pgName || ! email || !password){
            return res.status(400).json({message:'All fields are required'});
        }
        const exists = await User.findOne({email:email.toLowerCase()});
        if(exists){
            return res.status(400).json({message:'Email is already registered'});
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await User.create({
            name, 
            pgName,
            email:email.toLowerCase(),
            password:hashedPassword
        });
        return res.status(201).json({
            token:signToken(user._id),
            user:{
                id:user._id,
                name:user.name,
                pgName:user.pgName,
                email:user.email
            }
        });
    }catch(err){
        return res.status(500).json({message:'Registration failed', error:err.message});
    }
};
export const loginOwner = async (req, res)=>{
    try{
        const {email, password} = req.body || {};
        if(!email || !password){
            return res.status(400).json({message:'All fields are required'});
        }
        const user = await User.findOne({email:email.toLowerCase()});
        if(!user){
            return res.status(401).json({message:'Invalid email or password'});
        }
        const isMatch = await bcrypt.compare(password, user.password);
        if(!isMatch){
            return res.status(401).json({message:'Invalid email or password'});
        }
        return res.status(200).json({
            token:signToken(user._id),
            user:{
                id:user._id,
                name:user.name,
                pgName:user.pgName,
                email:user.email
            }
        });
    }catch(err){
        return res.status(500).json({message:'Login failed', error:err.message});
    }
}