import { FileType } from "../constants";

/**
 * Get file category based on mime type
 * @param mimeType - MIME type of file
 * @returns type of file
 */
export const getFileCategory = (mimeType: string): string => {
  if (mimeType.startsWith("image/")) return FileType.IMAGE;
  if (mimeType.startsWith("video/")) return FileType.VIDEO;
  if (mimeType.startsWith("audio/")) return FileType.AUDIO;
  if (mimeType.startsWith("application/pdf")) return FileType.DOCUMENT;
  if (
    mimeType.startsWith("application/msword") ||
    mimeType.includes("officedocument")
  )
    return FileType.DOCUMENT;
  return FileType.OTHER;
};
