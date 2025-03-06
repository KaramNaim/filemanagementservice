import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { fileRoutes, userRoutes, authRoutes, dashboardRoutes } from "./routes";
import { setupSwagger } from "./config/swagger";

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());

// Load Swagger
setupSwagger(app);

// Auth Routes
app.use("/v1/auth", authRoutes);

// User Routes
app.use("/v1/user", userRoutes);

// File Routes
app.use("/v1/file", fileRoutes);

// Dashboard Routes
app.use("/v1/dashboard", dashboardRoutes);

export default app;
