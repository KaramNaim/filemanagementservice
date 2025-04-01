import { Request, Response, NextFunction } from "express";
import { getClientFromApiKey } from "../services/client.service";

/**
 * Middleware to verify Api key and retrieve client from key
 */
export const authenticateApiKey = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const headerApiKey = req.headers["x-api-key"] as string;

    if (!headerApiKey) {
      res.status(401).json({ message: "Api Key is missing" });
      return;
    }

    const apiKey: any = await getClientFromApiKey({ apiKey: headerApiKey });

    if (!apiKey) {
      res.status(401).json({ message: "Client not found" });
      return;
    }

    req.apiKey = apiKey as any;

    // Pass control to the next middleware/route handler
    next();
  } catch (error) {
    res.status(401).json({ message: "Invalid or expired token" });
  }
};
