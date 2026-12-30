import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/dbConnection.js";
import authenticationRoutes from "./routes/authenticationRoutes.js"
import errorHandler from "./middleware/errorHandler.js";
import productRoutes from "./routes/productRoutes.js";
import userProfileRoutes from "./routes/userProfileRoutes.js"
import orderRoutes from "./routes/orderRoutes.js"

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) =>{
    res.status(200).json({
        success:true,
        message: "E-Commerce Backend API is running!"
    })
})

app.use("/api/auth", authenticationRoutes)
app.use("/api/products", productRoutes)
app.use("/api/users", userProfileRoutes)
app.use("/api/orders", orderRoutes)
app.use(errorHandler);


const PORT = process.env.PORT || 5000;

const startServer = async () =>{
    try{
        await connectDB();;
        
app.listen(PORT, () =>{
    console.log(`Server running on port ${PORT}`)
})

    }catch (error){
        console.log("Server startup failed:", error.message);
        process.exit(1)
    }
}

startServer();
