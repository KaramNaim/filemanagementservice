import { Request, Response, NextFunction } from "express";
import { uploadFileService } from "../services/file.service";

export const uploadFileController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await uploadFileService(req);
    
    if (result) {
      return res.status(201).json({ message: "File uploaded successfully" });
    } else {
      return res.status(400).json({ message: "File upload failed" });
    }
  } catch (error) {
    console.error("Upload error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};
