import { Request, Response, NextFunction } from "express";
import { User } from "../models";

const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const apiKey = req.headers["x-api-key"] as string;
    if (!apiKey) {
      res.status(403).json({ error: "API key required" });
      return;
    }

    const user = await User.findOne({ where: { apiKey, isDeleted: false } });
    if (!user) {
      res.status(401).json({ error: "Invalid API key" });
      return;
    }

    req.user = user.dataValues;
    next();
  } catch (error) {
    console.error("Authentication error:", error);
    res.status(500).json({ error: "Internal server error" });
    return;
  }
};

export { authenticate };
