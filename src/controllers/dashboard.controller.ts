import { Request, Response } from "express";
import { User, File } from "../models";
import { Sequelize } from "sequelize";
import { s3 } from "../config/aws-s3";
import { FileType } from "../constants";

/**
 * Get total folders count from S3 bucket
 */
const getTotalFoldersFromS3 = async (): Promise<number> => {
  try {
    const bucketName = process.env.AWS_BUCKET_NAME!;

    // List all objects in the bucket
    const response = await s3.listObjectsV2({ Bucket: bucketName }).promise();

    if (!response.Contents || response.Contents.length === 0) {
      return 0; // No folders found
    }

    // Extract unique folder names and count them
    const folderNames = new Set<string>();
    response.Contents.forEach((file) => {
      const fileKey = file.Key!;
      const folderName = fileKey.split("/")[0]; // Extract the first-level folder
      folderNames.add(folderName);
    });

    return folderNames.size; // Return the total number of unique folders
  } catch (error) {
    console.error("Error fetching total folders from S3:", error);
    return 0; // Return 0 in case of an error
  }
};

export const getDashboardStats = async (req: Request, res: Response) => {
  try {
    // Total Files
    const totalFiles = await File.count();

    // Total Folders
    const totalFolders = await getTotalFoldersFromS3();

    // Total Users who uploaded at least one file
    const activeUsers = await File.count({ distinct: true, col: "userId" });

    // Total Storage Used (sum of all file sizes)
    const totalStorageUsed = await File.sum("size");

    // Count of Encrypted Files
    const encryptedFiles = await File.count({ where: { isEncrypted: true } });

    // Public vs Private Files
    const publicFiles = await File.count({ where: { visibility: 1 } }); // Assuming 1 = Public
    const privateFiles = await File.count({ where: { visibility: 0 } }); // Assuming 0 = Private

    // Soft-Deleted Files
    const deletedFiles = await File.count({ where: { isDeleted: true } });

    // File Type Distribution
    const fileTypeStats = await File.findAll({
      attributes: ["type", [Sequelize.fn("COUNT", "type"), "count"]],
      group: ["type"],
    });

    // Get the top 5 largest files
    const largestFiles = await File.findAll({
      attributes: [
        "id",
        "originalName",
        "size",
        "mimeType",
        "userId",
        "createdAt",
      ],
      order: [["size", "DESC"]],
      limit: 10,
      include: [{ model: User, as: "user", attributes: ["uuid", "name"] }],
    });

    res.json({
      totalFolders,
      totalFiles,
      activeUsers,
      totalStorageUsed,
      encryptedFiles,
      publicFiles,
      privateFiles,
      deletedFiles,
      fileTypeStats,
      largestFiles,
    });
  } catch (error) {
    console.error("Error fetching dashboard stats:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

export const getUserUploadStats = async (req: Request, res: Response) => {
  try {
    const userUploadStats = await File.findAll({
      attributes: [
        "userId",
        [Sequelize.fn("COUNT", Sequelize.col("File.id")), "fileCount"],
      ],
      group: ["File.userId", "user.uuid", "user.name"],
      order: [[Sequelize.fn("COUNT", Sequelize.col("File.id")), "DESC"]],
      limit: 5,
      include: [{ model: User, as: "user", attributes: ["uuid", "name"] }],
    });

    res.json(userUploadStats);
  } catch (error) {
    console.error("❌ Error fetching upload trends:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};
