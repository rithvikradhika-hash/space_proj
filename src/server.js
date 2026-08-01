import express from "express"
import {config} from "dotenv"
import { connectDB,disconnectDB } from "./config/db.js";
const app = express();

//import routes


import authRoutes from './routes/authRoutes.js'
config();
connectDB();

//body parsing in middleare
app.use(express.json());
app.use(express.urlencoded({extended:true}));


//api routes

app.use('/auth',authRoutes)

app.get('/hello',(req,res)=>{
    res.json({message:"hello world"})
})

const PORT=5001;
const server = app.listen(PORT,()=>{
    console.log(`server running on port ${PORT}`)

});

process.on("unhandledRejection",async (err)=>{
    console.error("Unhandle rejection:",err);
    server.close(async()=>{
        await disconnectDB();
        process.exit(1);
    })
})

process.on("uncaughtException",async(err)=>{
    console.error("uncaught exception:",err);
    await disconnectDB();
    process.exit(1);
});

process.on("SIGTERM",async()=>{
    console.log("SIGTERM recieved, shutting down gracefully");
    server.close(async()=>{
        await disconnectDB();
        process.exit(0);
    })
})

