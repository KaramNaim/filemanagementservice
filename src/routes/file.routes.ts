import { Router } from "express";
import {
  deleteS3FoldersController,
  dynamicUploadFilesController,
  getAllFilesController,
  getGroupedFilesController,
  getS3FoldersController,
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

router.get("/all", authenticate, getAllFilesController);

router.get("/folders", authenticate, getS3FoldersController);

router.delete("/folders/delete", authenticate, deleteS3FoldersController);

export { router as fileRoutes };
