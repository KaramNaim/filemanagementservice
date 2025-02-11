import { Request, Response, NextFunction } from "express";

export const isAdmin = (req: Request, res: Response, next: NextFunction) => {
  if (req.user?.type !== "admin") {
    res
      .status(403)
      .json({ message: "Forbidden: Only admins can perform this action" });
    return;
  }
  next();
};
