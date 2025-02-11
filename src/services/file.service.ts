import { Request } from "express";

export const uploadFileService = async (req: Request): Promise<boolean> => {
  // Dummy function for now, will handle file processing later
  return true;
  // TODO: Get file info
  // TODO: Upload file to S3
  // TODO: Save file in DB
  // TODO: Return info in response
};
