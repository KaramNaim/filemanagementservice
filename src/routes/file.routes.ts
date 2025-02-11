import { Router } from "express";
import {
  getGroupedFilesController,
  uploadFileController,
} from "../controllers/file.controller";
import { authenticate } from "../middleware/auth";
import { upload } from "../config/multer";
import { allowedFilesLength } from "../constants";

const router = Router();

// Route for uploading files with dynamic folders
router.post(
  "/upload",
  authenticate,
  upload.array("files", allowedFilesLength),
  uploadFileController
);

// Route for retrieving files grouped by folders
router.get("/grouped", authenticate, getGroupedFilesController);

export { router as fileRoutes };
