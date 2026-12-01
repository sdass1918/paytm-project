import express from 'express';
import z from "zod";
import bcrypt from "bcrypt";
import jwt from 'jsonwebtoken';
import dotenv from "dotenv";
import { signinInput, signupInput } from '../config/types';
import { Users } from '../models/users';

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET;
if(!JWT_SECRET) {
    throw new Error("Jwt secret is not available")
}

const userRouter = express.Router();

userRouter.post("/signup", async(req, res) => {
    const data = z.safeParse(signupInput, req.body);
    if(!data.success) {
        return res.status(403).json({
            message: "Sorry please enter correct credentials!"
        })
    }

    const { firstName, lastName, email, password } = data.data;
    const hashedPassword = await bcrypt.hash(password, 10);
    const exists = await Users.findOne({
        email
    });
    if(exists) {
        return res.status(403).json({
            message: "Sorry but the user already exists!"
        })
    }
    const user = await Users.create({
        firstname: firstName,
        lastname: lastName,
        email: email,
        password: hashedPassword
    });

    res.status(201).json({
        message: "Congratulations! You have successfully signed up!",
        id: user.id
    })
})

userRouter.post("/signin", async(req, res)=>{
    const data = z.safeParse(signinInput, req.body);
    if(!data.success) {
        return res.status(403).json({
            message: "Please enter correct credentials!"
        })
    }

    const { email, password } = data.data;
    const user = await Users.findOne({
        email
    });

    if(!user) {
        return res.status(403).json({
            message: "The user does not exist! Please check the entered credentials."
        })
    }

    const match = await bcrypt.compare(password, user.password);
    if(!match) {
        return res.status(403).json({
            message: "Sorry the password is incorrect"
        })
    }

    const token = await jwt.sign(user, JWT_SECRET);
    res.status(200).json({
        message: "You have been successfully signed in",
        token: token
    })
})

export default userRouter;
