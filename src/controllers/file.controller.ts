import { Request, Response, NextFunction } from "express";
import {
  getFilesGroupedByFolders,
  uploadFileService,
} from "../services/file.service";

const uploadFileController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.files || !req.body.folderPath) {
      res
        .status(400)
        .json({ message: "No files uploaded or folder path missing" });
      return;
    }

    const files = Array.isArray(req.files) ? req.files : [];
    const folderPath = req.body.folderPath;
    const uploadedFiles = await uploadFileService(req.user, files, folderPath);

    if (uploadedFiles) {
      res
        .status(201)
        .json({ message: "Files uploaded successfully", files: uploadedFiles });
      return;
    } else {
      res.status(400).json({ message: "Files upload failed" });
      return;
    }
  } catch (error) {
    console.error("Upload error:", error);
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

export { uploadFileController, getGroupedFilesController };
