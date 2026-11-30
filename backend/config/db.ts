import mongoose from 'mongoose';

async function connectDb() {
    try {
        await mongoose.connect("mongodb://localhost:27017/paytm");
        console.log("Mongodb connected successfully!");
    } catch (error) {
        console.log(`Sorry an error occured, ${error}`);
    }
}

export default connectDb;
