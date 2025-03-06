import { Router } from "express";
import { loginAdminWithApiKey } from "../controllers/auth.controller";

const router = Router();

// API key admin login route
router.post("/admin/login", loginAdminWithApiKey);

export { router as authRoutes };
