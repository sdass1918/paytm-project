import mongoose from "mongoose";
import { Users } from "./users";

const accountSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: Users,
        required: true
    },
    amount: {
        type: Number,
        required: true
    }
});

export const Account = mongoose.model("Account", accountSchema);
