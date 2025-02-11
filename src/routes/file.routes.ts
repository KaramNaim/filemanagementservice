import { Router } from "express";
import { uploadFileController } from "../controllers/file.controller";
import { authenticate } from "../middleware/auth";

const router = Router();

// Upload file route
//@ts-ignore
router.post("/upload", authenticate, uploadFileController);

export { router as fileRoutes };
