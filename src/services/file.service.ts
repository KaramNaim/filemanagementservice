import { s3 } from "../config/aws-s3";
import { getFileCategory } from "../helpers";
import { File, User } from "../models";
import crypto from "crypto";
import AWS from "aws-sdk";
import { Request } from "express";
import { Op } from "sequelize";

const uploadFileService = async (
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

    // Step 2: Save file details in the database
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

    // Step 3: Upload file to S3
    await s3
      .upload({
        Bucket: process.env.AWS_BUCKET_NAME || "",
        Key: fileKey,
        Body: file.buffer,
        ContentType: fileMimeType,
      })
      .promise();

    uploadedFiles.push(savedFile);
  }

  // Step 4: Return files info in response
  return uploadedFiles;
};

const getFilesGroupedByFolders = async (userId: string) => {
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

const getAllFiles = async () => {
  const files = await File.findAll({
    where: { isDeleted: false },
  });

  return files;
};

const getS3FoldersWithMetadata = async (req: Request): Promise<any> => {
  try {
    const { search, page = 1, limit = 10 } = req.query;

    const bucketName = process.env.AWS_BUCKET_NAME!;

    // Convert page and limit to numbers
    const pageNumber = Math.max(Number(page) || 1, 1);
    const limitNumber = Math.max(Number(limit) || 10, 1);
    const offset = (pageNumber - 1) * limitNumber;

    // Get all objects in the bucket
    const response = await s3.listObjectsV2({ Bucket: bucketName }).promise();

    if (!response.Contents || response.Contents.length === 0) {
      return {
        message: "No folders found",
        pagination: {
          totalFolders: 0,
          currentPage: pageNumber,
          totalPages: 0,
          limit: limitNumber,
        },
        folders: [],
      };
    }

    const foldersMap: Record<string, any> = {};

    // Extract unique user UUIDs from folder names
    const userUuids = new Set<string>();
    response.Contents.forEach((file) => {
      const fileKey = file.Key!;
      const folderName = fileKey.split("/")[0]; // Extract the first-level folder
      userUuids.add(folderName);
    });

    // Fetch user details in one query for efficiency
    const users = await User.findAll({
      where: { uuid: Array.from(userUuids) },
      attributes: ["uuid", "name"], // Only get required fields
    });

    const userMap: Record<string, string> = {};
    users.forEach((user) => {
      userMap[user.dataValues.uuid] = user.dataValues.name; // Map UUIDs to names
    });

    // Process files again to build folder metadata
    response.Contents.forEach((file) => {
      const fileKey = file.Key!;
      const folderName = fileKey.split("/")[0]; // Extract the first-level folder

      if (!foldersMap[folderName]) {
        foldersMap[folderName] = {
          id: folderName,
          name: folderName,
          userName: userMap[folderName] || "Unknown User", // Associate user name
          type: "folder",
          url: `https://${bucketName}.s3.amazonaws.com/${fileKey}`, // First file URL as fallback
          size: 0,
          totalFiles: 0,
          createdAt: file.LastModified,
          modifiedAt: file.LastModified,
        };
      }

      // Update folder metadata
      foldersMap[folderName].totalFiles += 1;
      foldersMap[folderName].totalFolders = Object.keys(foldersMap).length;
      foldersMap[folderName].size += file.Size!;
      if (
        file.LastModified &&
        file.LastModified > foldersMap[folderName].modifiedAt
      ) {
        foldersMap[folderName].modifiedAt = file.LastModified;
      }
      if (
        file.LastModified &&
        file.LastModified < foldersMap[folderName].createdAt
      ) {
        foldersMap[folderName].createdAt = file.LastModified;
      }
    });

    // Convert foldersMap to an array and apply pagination
    let allFolders = Object.values(foldersMap);
    const totalFolders = allFolders.length;

    // **Apply search filter** (checks if folder name includes search term)
    if (search) {
      const searchTerm = (search as string).toLowerCase();
      allFolders = allFolders.filter((folder) =>
        folder.name.toLowerCase().includes(searchTerm)
      );
    }

    const paginatedFolders = allFolders.slice(offset, offset + limitNumber);

    return {
      message: "Folders retrieved successfully",
      pagination: {
        totalFolders,
        currentPage: pageNumber,
        totalPages: Math.ceil(totalFolders / limitNumber),
        limit: limitNumber,
      },
      folders: paginatedFolders,
    };
  } catch (error) {
    console.error("Error fetching formatted S3 folders:", error);
    throw new Error("Failed to retrieve formatted folders from S3.");
  }
};

const deleteS3FoldersService = async (
  folderIds: string | string[]
): Promise<string[]> => {
  try {
    const bucketName = process.env.AWS_BUCKET_NAME!;
    const foldersToDelete = Array.isArray(folderIds) ? folderIds : [folderIds];
    const deletedFolders: string[] = [];

    for (const folderId of foldersToDelete) {
      // List all objects inside the folder
      const listParams = {
        Bucket: bucketName,
        Prefix: `${folderId}/`, // Target the specific folder
      };

      const listedObjects = await s3.listObjectsV2(listParams).promise();

      if (!listedObjects.Contents || listedObjects.Contents.length === 0) {
        console.warn(`⚠️ Folder ${folderId} not found or already empty.`);
        continue;
      }

      // Delete all files from S3
      const deleteParams = {
        Bucket: bucketName,
        Delete: {
          Objects: listedObjects.Contents.map((obj) => ({ Key: obj.Key! })),
        },
      };

      await s3.deleteObjects(deleteParams).promise();

      // Remove the corresponding files from the database
      await File.destroy({
        where: {
          userId: folderId,
        },
      });

      deletedFolders.push(folderId);
    }

    return deletedFolders;
  } catch (error) {
    console.error("Error deleting folders from S3 and database:", error);
    throw new Error("Failed to delete folders from S3 and database.");
  }
};

export {
  uploadFileService,
  getFilesGroupedByFolders,
  getAllFiles,
  getS3FoldersWithMetadata,
  deleteS3FoldersService,
};
