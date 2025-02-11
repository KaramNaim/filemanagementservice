import { Router } from "express";
import {
  getGroupedFilesController,
  uploadFileController,
} from "../controllers/file.controller";
import { authenticate } from "../middleware/auth";
import { upload } from "../config/multer";

const router = Router();

// Route for uploading files with dynamic folders
router.post(
  "/upload",
  authenticate,
  upload.single("file"),
  uploadFileController
);

// Route for retrieving files grouped by folders
router.get("/grouped", authenticate, getGroupedFilesController);

export { router as fileRoutes };
