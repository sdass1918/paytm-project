import express from "express";
import { authmiddleware } from "../middleware/authmiddleware";
import { Account } from "../models/account";
import z from "zod";
import { transactionInput } from "../config/types";
import mongoose from "mongoose";

const accountRouter = express.Router();

accountRouter.get('/balance', authmiddleware, async(req, res) => {
    const userId = req.userId;
    const account = await Account.findOne({
        userId
    });
    if(!account) {
        return res.status(411).json({
            message: "Sorry the account for this user does not exist!"
        })
    }

    res.status(200).json({
        message: "You can now see the balance of this user",
        balance: account.amount
    })
})

accountRouter.post('/transfer', authmiddleware, async(req, res) => {
    const userId = req.userId;
    const { data, success } = z.safeParse(transactionInput, req.body);
    if(!success) {
        return res.status(411).json({
            message: "Please send the correct input body for transaction"
        })
    }

    const session = await mongoose.startSession();
    session.startTransaction();
    const { to, amount } = data;

    const from = await Account.findOne({
        userId
    }).session(session)

    if(!from || from.amount < amount) {
        await session.abortTransaction();
        return res.status(400).json({
            message: "Sorry the transaction could not happen as the user does not have sufficient balance."
        })
    }

    const To = await Account.findOne({
        to
    }).session(session)

    if(!To) {
        await session.abortTransaction();
        return res.status(400).json({
            message: "Sorry the user whom you want to send money does not exist"
        })
    }

    await Account.findByIdAndUpdate({userId: userId}, {$inc: {amount: -amount}}).session(session);
    await Account.findByIdAndUpdate({userId: to}, {$inc: {amount: amount}}).session(session);

    await session.commitTransaction();
    res.status(200).json({
        message: "Congrats the transaction has been successful!"
    })
})

export default accountRouter;
