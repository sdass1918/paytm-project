import express from "express";
import cors from 'cors';
import connectDb from "./config/db";
import router from "./routes/index.ts";

const app = express();

app.use(express.json());
app.use(cors());

connectDb();

app.get('/', (req, res)=>{
    res.send("Hii there! Excited to start a new project.");
})

app.use('/api/v1', router);

app.listen(3000, () => {
    console.log('The app is running on port 3000');
})
