import express from "express";

const app = express();

app.use(express.json());

app.get('/', (req, res)=>{
    res.send("Hii there! Excited to start a new project.");
})

app.listen(3000, () => {
    console.log('The app is running on port 3000');
})
