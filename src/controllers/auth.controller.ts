import { Request, Response, NextFunction } from "express";
import { authenticateUser, getUserInfo } from "../services/auth.service";

export const login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { email, password } = req.body;
    const result = await authenticateUser({email, password});
    res.json(result);
  } catch (error) {
    if (error instanceof Error) {
      res.status(401).json({ message: error.message });
    } else {
      res.status(401).json({ message: "Invalid Credentials" });
    }
  }
};


export const getUserFromRequest = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { uuid, email } = req.user;
      const result = await getUserInfo({userId: uuid, email});
      res.json(result);
    } catch (error) {
      if (error instanceof Error) {
        res.status(401).json({ message: error.message });
      } else {
        res.status(401).json({ message: "Invalid User" });
      }
    }
  };
