import express from "express";
import connectDb from "./config/db";

const app = express();

app.use(express.json());

connectDb();

app.get('/', (req, res)=>{
    res.send("Hii there! Excited to start a new project.");
})

app.listen(3000, () => {
    console.log('The app is running on port 3000');
})
