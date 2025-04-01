import jwt from "jsonwebtoken";
import { JWT_SECRET, JWT_EXPIRES_IN } from "../config/env";
import { User } from "../models/user.model";

/**
 * Authenticate user and generate JWT token
 * @param credentials User credentials (email and password)
 */
export const authenticateUser = async ({
  email,
  password,
}: {
  email: string;
  password: string;
}) => {
  if (!email || !password) {
    throw new Error("Email and password are required");
  }

  // Find user by email
  const user = await User.findOne({
    where: { email },
    raw: true,
  });

  if (!user) {
    throw new Error("Invalid credentials");
  }

  // Compare password
  const isMatch = await User.comparePassword(password, user.password);
  if (!isMatch) {
    throw new Error("Invalid credentials");
  }

  // Generate JWT token
  const accessToken = generateToken({ userId: user.uuid, email: user.email });

  return {
    accessToken,
    user: { uuid: user.uuid, name: user.name, email: user.email },
  };
};

/**
 * Retrieve user information based on userId or email
 * @param criteria Search criteria (either userId or email)
 */
export const getUserInfo = async ({
  userId,
  email,
}: {
  userId?: string;
  email?: string;
}) => {
  if (!userId && !email) {
    throw new Error("userId or email is required");
  }

  // Find user by either userId or email
  const user = await User.findOne({
    where: {
      ...(userId ? { uuid: userId } : {}),
      ...(email ? { email } : {}),
    },
    raw: true,
  });

  if (!user) {
    throw new Error("User not found or invalid credentials");
  }

  return {
    uuid: user.uuid,
    name: user.name,
    email: user.email,
    type: user.type,
  };
};

/**
 * Generate JWT token
 * @param payload Token payload containing userId and email
 */
export const generateToken = ({
  userId,
  email,
}: {
  userId: string;
  email: string;
}) => {
  if (!JWT_SECRET) {
    throw new Error("JWT_SECRET is not defined in environment variables");
  }

  // @ts-ignore
  const token = jwt.sign({ userId, email }, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  });
  return token;
};

/**
 * Verify JWT token
 * @param token JWT token to verify
 */
export const verifyToken = (token: string) => {
  try {
    if (!JWT_SECRET) {
      throw new Error("JWT_SECRET is not defined in environment variables");
    }

    // Verify token using the secret key
    const decoded = jwt.verify(token, JWT_SECRET);

    return decoded;
  } catch (error) {
    throw new Error("Invalid or expired token");
  }
};
