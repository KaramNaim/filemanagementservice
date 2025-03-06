import { Router } from "express";
import { authenticate } from "../middleware/auth";
import {
  getDashboardStats,
  getUserUploadStats,
} from "../controllers/dashboard.controller";
import { isAdmin } from "../middleware/isAdmin";

const router = Router();

// Fetch dashboard statistics
router.get("/stats", authenticate, isAdmin, getDashboardStats);

// Fetch upload trends
router.get("/upload-trends", authenticate, getUserUploadStats);

export { router as dashboardRoutes };
