import mongoose from 'mongoose';
import dotenv from "dotenv";

dotenv.config();

const DB_URL = process.env.DATABASE_URL!;
if(!DB_URL) {
    throw new Error("DB Url is missing")
}

async function connectDb() {
    try {
        await mongoose.connect(DB_URL);
        console.log("Mongodb connected successfully!");
    } catch (error) {
        console.log(`Sorry an error occured, ${error}`);
    }
}

export default connectDb;
