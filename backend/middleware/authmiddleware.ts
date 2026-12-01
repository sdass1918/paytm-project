import jwt from "jsonwebtoken";
import type { JwtPayload } from "jsonwebtoken";
import { Users } from "../models/users";
import dotenv from "dotenv";
import type { Request, Response, NextFunction } from "express";

dotenv.config();
const JWT_SECRET = process.env.JWT_SECRET;
if(!JWT_SECRET) {
    throw new Error("JWT SECRET is missing!")
}

export const authmiddleware = async(req: Request, res: Response, next: NextFunction ) => {
    const token = req.headers.authorization?.split(" ")[1];
    if(!token) {
        return res.status(403).json({
            message: "You are not authorised please sign in first"
        })
    }

    const payload = jwt.verify(token, JWT_SECRET) as JwtPayload;
    const { email, password } = payload;
    const user = await Users.findOne({
        email
    });
    if(!user) {
        return res.status(403).json({
            message: "Sorry the user is not yet registered"
        })
    }
    req.userId = user.id;
    next();
}
