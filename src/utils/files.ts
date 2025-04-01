import { FileType } from "../constants";

/**
 * Get file category based on mime type
 * @param mimeType - MIME type of file
 * @returns type of file
 */
export const getFileCategory = (mimeType: string): FileType => {
  if (mimeType.startsWith("image/")) return FileType.IMAGE;
  if (mimeType.startsWith("video/")) return FileType.VIDEO;
  if (mimeType.startsWith("audio/")) return FileType.AUDIO;
  if (mimeType.startsWith("application/pdf")) return FileType.PDF;
  if (
    mimeType.startsWith("application/msword") ||
    mimeType.includes("officedocument")
  )
    return FileType.DOCUMENT;
  return FileType.OTHER;
};

export const getFileExtension = (fileName: string): string => {
  const lastDotIndex = fileName.lastIndexOf(".");
  return lastDotIndex !== -1 ? fileName.slice(lastDotIndex + 1).toLowerCase() : "";
};
