import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { fileRoutes, userRoutes } from "./routes";

dotenv.config();
const app = express();

app.use(cors());

app.use(express.json());

// File Routes
app.use("/v1/file", fileRoutes);

// User Routes
app.use("/v1/user", userRoutes);


export default app;
