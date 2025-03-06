import { Request, Response, NextFunction } from "express";
import {
  deleteS3FoldersService,
  getAllFiles,
  getFilesGroupedByFolders,
  getS3FoldersWithMetadata,
  uploadFileService,
} from "../services/file.service";
import { UniqueConstraintError, ValidationError } from "sequelize";
import { s3 } from "../config/aws-s3";
import { File } from "../models";

const uploadFileController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const isSingleFileUpload = req.file && !req.files;

    if ((!req.file && !req.files) || !req.body.folderPath) {
      res.status(400).json({
        message: `No ${isSingleFileUpload ? "file" : "files"} uploaded or folder path missing`,
      });
      return;
    }

    const files = req.file
      ? [req.file]
      : Array.isArray(req.files)
        ? req.files
        : [];
    const folderPath = req.body.folderPath;
    const uploadedFiles = await uploadFileService(req.user, files, folderPath);

    if (uploadedFiles) {
      res.status(201).json({
        message: `${isSingleFileUpload ? "File" : "Files"} uploaded successfully`,
        files: uploadedFiles,
      });
      return;
    } else {
      res.status(400).json({
        message: `${isSingleFileUpload ? "File" : "Files"} upload failed`,
      });
      return;
    }
  } catch (error) {
    console.error("Upload error:", error);

    if (error instanceof UniqueConstraintError) {
      res.status(409).json({
        message: "Duplicate file detected. The same file already exists.",
        detail: error.errors.map((e) => e.message),
      });
      return;
    }

    if (error instanceof ValidationError) {
      res.status(400).json({
        message: "Validation error while uploading the file.",
        detail: error.errors.map((e) => e.message),
      });
      return;
    }

    res.status(500).json({ message: "Internal server error" });
    return;
  }
};

const dynamicUploadFilesController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const filesObject = req.files as
      | { [fieldname: string]: Express.Multer.File[] }
      | undefined;

    const singleFile = filesObject?.["file"] ? filesObject["file"][0] : null;
    const multipleFiles = filesObject?.["files"] || [];

    // Determine whether it's a single or multiple file upload
    const isSingleFileUpload = !!singleFile && multipleFiles.length === 0;
    const files = singleFile ? [singleFile] : multipleFiles;

    if (files.length === 0 || !req.body.folderPath) {
      res.status(400).json({
        message: `No ${isSingleFileUpload ? "file" : "files"} uploaded or folder path missing`,
      });
      return;
    }

    const folderPath = req.body.folderPath;
    const uploadedFiles = await uploadFileService(req.user, files, folderPath);

    if (uploadedFiles) {
      res.status(201).json({
        message: `${isSingleFileUpload ? "File" : "Files"} uploaded successfully`,
        files: uploadedFiles,
      });
      return;
    } else {
      res.status(400).json({
        message: `${isSingleFileUpload ? "File" : "Files"} upload failed`,
      });
      return;
    }
  } catch (error) {
    console.error("Upload error:", error);

    if (error instanceof UniqueConstraintError) {
      res.status(409).json({
        message: "Duplicate file detected. The same file already exists.",
        detail: error.errors.map((e) => e.message),
      });
      return;
    }

    if (error instanceof ValidationError) {
      res.status(400).json({
        message: "Validation error while uploading the file.",
        detail: error.errors.map((e) => e.message),
      });
      return;
    }

    res.status(500).json({ message: "Internal server error" });
    return;
  }
};

const getGroupedFilesController = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    const groupedFiles = await getFilesGroupedByFolders(req.user.uuid);
    res.status(200).json({ groupedFiles });
    return;
  } catch (error) {
    console.error("Fetch grouped files error:", error);
    res.status(500).json({ message: "Internal server error" });
    return;
  }
};

const getAllFilesController = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    const files = await getAllFiles();
    res.status(200).json({ files });
    return;
  } catch (error) {
    console.error("Fetch all files error:", error);
    res.status(500).json({ message: "Internal server error" });
    return;
  }
};

const getS3FoldersController = async (req: Request, res: Response) => {
  try {
    const result = await getS3FoldersWithMetadata(req);

    res.status(200).json(result);
    return;
  } catch (error) {
    console.error("Error retrieving S3 folders:", error);
    res.status(500).json({ message: "Internal server error" });
    return;
  }
};

const deleteS3FoldersController = async (req: Request, res: Response) => {
  try {
    const { folderIds } = req.body;

    if (!folderIds || (Array.isArray(folderIds) && folderIds.length === 0)) {
      res.status(400).json({ message: "No folder IDs provided" });
      return;
    }

    // Call the service function
    const deletedFolders = await deleteS3FoldersService(folderIds);

    if (deletedFolders.length === 0) {
      res.status(404).json({ message: "No matching folders found in S3" });
      return;
    }

    res.status(200).json({
      message: "Folders deleted successfully",
      deletedFolders,
    });
    return;
  } catch (error) {
    console.error("Error deleting folders from S3:", error);
    res.status(500).json({ message: "Internal server error" });
    return;
  }
};

export {
  uploadFileController,
  dynamicUploadFilesController,
  getGroupedFilesController,
  getAllFilesController,
  getS3FoldersController,
  deleteS3FoldersController,
};
