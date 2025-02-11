import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import {fileRoutes} from "./routes";

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());

// Routes
app.use("/v1/files", fileRoutes);

export default app;
