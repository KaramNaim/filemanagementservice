import { Router } from "express";
import {
  dynamicUploadFilesController,
  getGroupedFilesController,
  uploadFileController,
} from "../controllers/file.controller";
import { upload } from "../config/multer";
import { allowedFilesLength } from "../constants";
import { authenticate } from "../middleware/auth";

const router = Router();

// Route for uploading a single file
router.post(
  "/upload/single",
  authenticate,
  upload.single("file"),
  uploadFileController
);

// Route for uploading multiple files
router.post(
  "/upload/multiple",
  authenticate,
  upload.array("files", allowedFilesLength),
  uploadFileController
);

// Route for uploading single or multiple files dynamically
router.post(
  "/upload",
  authenticate,
  upload.fields([
    { name: "file", maxCount: 1 },
    { name: "files", maxCount: allowedFilesLength },
  ]),
  dynamicUploadFilesController
);

// Route for retrieving files grouped by folders
router.get("/grouped", authenticate, getGroupedFilesController);

export { router as fileRoutes };
