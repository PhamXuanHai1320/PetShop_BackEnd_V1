import express from 'express';
import dotenv from 'dotenv';

import { connectDB } from './src/config/db.js';
import authRoutes from './src/routers/authRoutes.js';
import petRouters from './src/routers/petRoutes.js';
import productRouters from './src/routers/productRoutes.js';
import employeeRouter from './src/routers/employeeRoutes.js';
import customerRouter from './src/routers/customerRoutes.js';
import cartRoutes from './src/routers/cartRoutes.js';
import orderRoutes from './src/routers/orderRoutes.js';
import suggetRoutes from './src/routers/suggestionRouter.js';
import cors from 'cors';

dotenv.config();

const app = express();
app.use(express.json())

await connectDB(process.env.DB_URI);

app.use(cors({
  origin: 'http://localhost:3001', // Cho phép cụ thể nguồn front-end
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use("/api/auth", authRoutes);
app.use("/api/pets", petRouters);
app.use("/api/products",productRouters);
app.use("/api/employees", employeeRouter);
app.use("/api/customers", customerRouter);
app.use("/api/cart", cartRoutes);
app.use("/api/order", orderRoutes);
app.use("/api/search",suggetRoutes);

app.listen(process.env.PORT, () =>{
    console.log(`Server is running on http://localhost:${process.env.PORT}`);
    
})