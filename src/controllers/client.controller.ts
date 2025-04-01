import { Request, Response, NextFunction } from "express";
import {
  createClient,
  updateClient,
  getClient,
  getClients,
  deleteClient,
} from "../services/client.service";

const MODEL = "Client";

export const add = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await createClient(req.body);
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
    const result = await updateClient({ uuid, updateData: req.body });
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
    const result = await getClient({ uuid });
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
    const result = await getClients({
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
    const result = await deleteClient({ uuid });
    res.json(result);
  } catch (error) {
    if (error instanceof Error) {
      res.status(500).json({ message: error.message });
    } else {
      res.status(500).json({ message: `Error Deleting ${MODEL}` });
    }
  }
};
