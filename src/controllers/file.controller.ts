import { Request, Response, NextFunction } from "express";
import { getFileStream } from "../utils/s3-buckets";
import {
  createFile,
  updateFile,
  getFile,
  getFiles,
  deleteFile,
  uploadFileService,
  getFileInfo,
  getFileUrl,
} from "../services/file.service";

const MODEL = "File";

export const add = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await createFile(req.body);
    res.json(result);
  } catch (error) {
    if (error instanceof Error) {
      res.status(500).json({ message: error.message });
    } else {
      res.status(500).json({ message: `Error Adding ${MODEL}` });
    }
  }
};

export const update = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const uuid = req.params.uuid;
    const result = await updateFile({ uuid, updateData: req.body });
    res.json(result);
  } catch (error) {
    if (error instanceof Error) {
      res.status(500).json({ message: error.message });
    } else {
      res.status(500).json({ message: `Error Updating ${MODEL}` });
    }
  }
};

export const get = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const uuid = req.params.uuid;
    const result = await getFile({ uuid });
    res.json(result);
  } catch (error) {
    if (error instanceof Error) {
      res.status(500).json({ message: error.message });
    } else {
      res.status(500).json({ message: `Error Getting ${MODEL}` });
    }
  }
};

export const getAll = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const {
      page,
      pageSize,
      order,
      orderDirection,
      ...filters
    }: {
      filters?: Record<string, any>;
      page?: string;
      pageSize?: string;
      order?: string;
      orderDirection?: "asc" | "desc";
    } = req.query;
    const result = await getFiles({
      filters,
      page: parseInt(page ?? "0", 10),
      pageSize: parseInt(pageSize ?? "10", 10),
      order,
      orderDirection,
    });
    res.json(result);
  } catch (error) {
    if (error instanceof Error) {
      res.status(500).json({ message: error.message });
    } else {
      res.status(500).json({ message: `Error Getting All ${MODEL}` });
    }
  }
};

export const remove = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const uuid = req.params.uuid;
    const result = await deleteFile({ uuid });
    res.json(result);
  } catch (error) {
    if (error instanceof Error) {
      res.status(500).json({ message: error.message });
    } else {
      res.status(500).json({ message: `Error Deleting ${MODEL}` });
    }
  }
};

export const uploadFile = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const filesObject = req.files as
      | { [fieldname: string]: Express.Multer.File[] }
      | undefined;

    const apiKey = req.apiKey;
    const apiKeyUuid = apiKey?.uuid;
    const clientUuid = apiKey?.client?.uuid;

    if (!apiKeyUuid || !clientUuid) {
      res.status(401).json({ message: `Unauthorized` });
      return;
    }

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
    const options = {
      public: req.body.public,
    };
    const folderPath = (req.body.folderPath as string) || "";
    const result = await uploadFileService({
      clientUuid,
      folderPath,
      apiKeyUuid,
      files,
      options,
    });
    res.json(result);
  } catch (error) {
    if (error instanceof Error) {
      res.status(500).json({ message: error.message });
    } else {
      res.status(500).json({ message: `Error Getting ${MODEL}` });
    }
  }
};

export const getInfo = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const uuid = req.params.uuid;
    const result = await getFileInfo({ uuid });
    res.json(result);
  } catch (error) {
    if (error instanceof Error) {
      res.status(500).json({ message: error.message });
    } else {
      res.status(500).json({ message: `Error Getting ${MODEL}` });
    }
  }
};

export const getUrl = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const uuid = req.params.uuid;
    const result = await getFileUrl({ uuid });
    res.json(result);
  } catch (error) {
    if (error instanceof Error) {
      res.status(500).json({ message: error.message });
    } else {
      res.status(500).json({ message: `Error Getting ${MODEL}` });
    }
  }
};

export const getContent = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const uuid = req.params.uuid;

    const file = await getFile({ uuid });

    // Get file stream from S3
    const fileStream = await getFileStream({
      bucketName: file.s3Bucket?.name,
      key: file.key,
    });

    if (!fileStream) {
      res.status(500).json({ error: "Unable to retrieve file" });
    }

    // Set appropriate content type
    res.setHeader("Content-Type", file.mimeType);
    res.setHeader(
      "Content-Disposition",
      `inline; filename="${file.originalName}"`
    );

    // Pipe the stream to response
    // fileStream.pipe(res);
    (fileStream as NodeJS.ReadableStream).pipe(res);
  } catch (error) {
    if (error instanceof Error) {
      res.status(500).json({ message: error.message });
    } else {
      res.status(500).json({ message: `Error Getting ${MODEL}` });
    }
  }
};
