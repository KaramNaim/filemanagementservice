import { Request, Response } from "express";
import { User } from "../models/user.model";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "your_secret_key"; // Make sure to store this in .env

export const loginAdminWithApiKey = async (req: Request, res: Response) => {
  try {
    const { apiKey } = req.body;

    if (!apiKey) {
      res.status(400).json({ message: "API key is required" });
      return;
    }

    // Find the user by API key
    const user = await User.findOne({ where: { apiKey, isDeleted: false } });

    if (!user) {
      res.status(401).json({ message: "Invalid API key" });
      return;
    }

    // Check if user is an admin
    if (user.dataValues.type !== "admin") {
      res.status(403).json({ message: "Access denied. Admins only" });
      return;
    }

    // Generate JWT token and refresh token
    const payload = {
      uuid: user.dataValues.uuid,
      name: user.dataValues.name,
      role: "admin",
      apiKey,
    };

    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: "1h" });
    const refreshToken = jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });

    res.status(200).json({
      message: "Admin login successful",
      bearer: { token, refreshToken },
      user: {
        uuid: user.dataValues.uuid,
        name: user.dataValues.name,
        role: "admin",
      },
    });
    return;
  } catch (error) {
    console.error("Admin login error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};
