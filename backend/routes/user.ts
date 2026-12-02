import express from 'express';
import z from "zod";
import bcrypt from "bcrypt";
import jwt from 'jsonwebtoken';
import dotenv from "dotenv";
import { signinInput, signupInput, updateInput } from '../config/types';
import { Users } from '../models/users';
import { authmiddleware } from '../middleware/authmiddleware';
import { Account } from '../models/account';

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

    await Account.create({
        userId: user.id,
        amount: 1 + Math.random() * 10000
    })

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

userRouter.put("/", authmiddleware, async(req, res) => {
    const userId = req.userId;
    const { success, data } = z.safeParse(updateInput, req.body);
    if(!success) {
        return res.status(411).json({
            message: "Please enter the inputs in correct format"
        })
    }
    const { password: updated_password, firstName: updated_firstname, lastName: updated_lastname } = data;
    const user = await Users.findOne({
        userId
    });
    if(!user) {
        return res.status(411).json({
            message: "Sorry the user does not exist"
        })
    }
    await Users.updateOne({ userId }, 
        {
            firstname: updated_firstname,
            lastname: updated_lastname,
            password: updated_password
        }
    );
    res.status(200).json({
        message: "The user data has been updated successfully"
    })
})

userRouter.get('/bulk', async(req, res)=>{
    const filter = req.query.filter as string || "";
    const users = await Users.find({
        $or: [
            {
                firstname: {
                    $regex: filter
                }
            },
            {
                lastname: {
                    $regex: filter
                }
            }
        ]
    })
    res.status(200).json({
        user: users.map(user => ({
            email: user.email,
            firstName: user.firstname,
            lastName: user.lastname,
            _id: user.id
        }))
    })
})

export default userRouter;
