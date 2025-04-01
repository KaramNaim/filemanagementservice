import { Request, Response, NextFunction } from "express";
import {
  createS3Bucket,
  updateS3Bucket,
  getS3Bucket,
  getS3Buckets,
  deleteS3Bucket,
  getFolderContent
} from "../services/s3Bucket.service";

const MODEL = "S3Bucket";

export const add = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await createS3Bucket(req.body);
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
    const result = await updateS3Bucket({ uuid, updateData: req.body });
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
    const result = await getS3Bucket({ uuid });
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
    const result = await getS3Buckets({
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
    const result = await deleteS3Bucket({ uuid });
    res.json(result);
  } catch (error) {
    if (error instanceof Error) {
      res.status(500).json({ message: error.message });
    } else {
      res.status(500).json({ message: `Error Deleting ${MODEL}` });
    }
  }
};


export const getContent = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const bucketUuid = req.params.uuid;
    const folderPath = req.query.folderPath as string;
    const result = await getFolderContent({ bucketUuid, folderPath });
    res.json(result);
  } catch (error) {
    if (error instanceof Error) {
      res.status(500).json({ message: error.message });
    } else {
      res.status(500).json({ message: `Error Getting ${MODEL}` });
    }
  }
};