import { Request, Response, NextFunction } from "express";
import { verifyToken, getUserInfo } from "../services/auth.service";
import { UserType } from "../constants";

/**
 * Middleware to verify JWT token and retrieve user from token
 */
export const authenticateAdmin = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // Get token from Authorization header
    const token = req.header("Authorization")?.replace("Bearer ", "");

    if (!token) {
      res.status(401).json({ message: "Authentication token is missing" });
      return;
    }

    // Verify the token and get decoded data
    const decoded: any = verifyToken(token);

    // Find the user by the decoded userId
    const user = await getUserInfo({
      userId: decoded.userId,
      email: decoded.email,
    });

    if (!user) {
      res.status(401).json({ message: "User not found" });
      return;
    }

    if (user.type !== UserType.ADMIN) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }
    req.user = {
      uuid: user.uuid,
      name: user.name,
      email: user.email,
      type: user.type,
    } as any;

    // Pass control to the next middleware/route handler
    next();
  } catch (error) {
    res.status(401).json({ message: "Invalid or expired token" });
  }
};
