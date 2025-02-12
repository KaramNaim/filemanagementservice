import { s3 } from "../config/aws-s3";
import { getFileCategory } from "../helpers";
import { File, User } from "../models";
import crypto from "crypto";

export const uploadFileService = async (
  user: User,
  files: Express.Multer.File[],
  folderPath: string
): Promise<File[]> => {
  const uploadedFiles = [];

  for (const file of files) {
    // Step 1: Extract file info
    const fileOriginalName = file.originalname;
    const fileKey = `${user.uuid}/${folderPath}/${crypto.randomUUID()}-${fileOriginalName}`;
    const fileSize = file.size;
    const fileMimeType = file.mimetype;
    const fileChecksum = crypto
      .createHash("sha256")
      .update(file.buffer)
      .digest("hex");

    console.debug("file info", {
      fileOriginalName,
      fileKey,
      fileSize,
      fileMimeType,
      fileChecksum,
    });

    // Step 2: Upload file to S3
    await s3
      .upload({
        Bucket: process.env.AWS_BUCKET_NAME || "",
        Key: fileKey,
        Body: file.buffer,
        ContentType: fileMimeType,
      })
      .promise();

    // Step 3: Save file details in the database
    const savedFile = await File.create({
      uuid: crypto.randomUUID(),
      path: folderPath,
      size: fileSize,
      userId: user.uuid,
      mimeType: fileMimeType,
      checksum: fileChecksum,
      originalName: fileOriginalName,
      type: getFileCategory(fileMimeType),
      metadata: { uploadedBy: user.name },
      fullPath: `https://${process.env.AWS_BUCKET_NAME}.s3.amazonaws.com/${fileKey}`,
    });

    uploadedFiles.push(savedFile);
  }

  // Step 4: Return files info in response
  return uploadedFiles;
};

export const getFilesGroupedByFolders = async (userId: string) => {
  const files = await File.findAll({
    where: { userId, isDeleted: false },
  });

  const groupedFiles: Record<string, any[]> = {};
  files.forEach((file) => {
    const folderPath = file.dataValues.path; // Full folder path from request
    if (!groupedFiles[folderPath]) {
      groupedFiles[folderPath] = [];
    }
    groupedFiles[folderPath].push(file);
  });

  return groupedFiles;
};
