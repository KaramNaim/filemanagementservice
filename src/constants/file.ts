export enum Visibility {
    PUBLIC = 0,
    PRIVATE = 1,
  }
  
  export enum FileType {
    PDF = "pdf",
    IMAGE = "image",
    VIDEO = "video",
    AUDIO = "audio",
    DOCUMENT = "document",
    OTHER = "other",
  }
  
  // Maximum number of files allowed to upload at once
  export const allowedFilesLength = 10;
  
  // Maximum file size allowed to upload
  export const limitedFileSize = 10 * 1024 * 1024; // 10 MB,
  
  // Allowed file types to upload
  export const allowedFileTypes = ["image/jpeg", "image/png", "application/pdf"];
  