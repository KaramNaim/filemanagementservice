import { Request, Response, NextFunction } from "express";
import { User } from "../models";

const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const apiKey = req.headers["x-api-key"];
  if (!apiKey) return res.status(403).json({ error: "API key required" });

  const user = await User.findOne({ where: { apiKey } });
  if (!user) return res.status(401).json({ error: "Invalid API key" });

  // @ts-ignore
  req.user = user;
  next();
};

export { authenticate };
