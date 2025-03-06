import { Op } from "sequelize";
import { Request, Response } from "express";
import { User } from "../models/user.model";
import { UserType } from "../constants";

export const getUserTypesController = (_req: Request, res: Response) => {
  try {
    const userTypes = Object.entries(UserType).map(([label, value]) => ({
      label,
      value,
    }));

    res.status(200).json({
      message: "User types retrieved successfully",
      userTypes,
    });
    return;
  } catch (error) {
    console.error("Error retrieving user types:", error);
    res.status(500).json({ message: "Internal server error" });
    return;
  }
};

const getAllUsersController = async (req: Request, res: Response) => {
  try {
    const { search, page = 1, limit = 10 } = req.query;

    // Convert page and limit to numbers
    const pageNumber = Math.max(Number(page) || 1, 1);
    const limitNumber = Math.max(Number(limit) || 10, 1);
    const offset = (pageNumber - 1) * limitNumber;

    // Construct search filter for any field
    const searchFilter = search
      ? {
          [Op.or]: [
            { name: { [Op.iLike]: `%${search}%` } },
            { type: { [Op.iLike]: `%${search}%` } },
          ],
        }
      : {};

    // Fetch users with filters and pagination
    const { rows: users, count: totalUsers } = await User.findAndCountAll({
      where: {
        id: { [Op.ne]: req.user.id }, // Exclude the logged-in user
        isDeleted: false,
        ...searchFilter,
      },
      offset,
      limit: limitNumber,
      order: [["createdAt", "DESC"]], // Sort by newest users first
    });

    res.status(200).json({
      message: "Users retrieved successfully",
      pagination: {
        totalUsers,
        currentPage: pageNumber,
        totalPages: Math.ceil(totalUsers / limitNumber),
        limit: limitNumber,
      },
      users,
    });
    return;
  } catch (error) {
    console.error("Get all users error:", error);
    res.status(500).json({ message: "Internal server error" });
    return;
  }
};

const addUserController = async (req: Request, res: Response) => {
  try {
    const { name, type } = req.body;
    const user = await User.create({ name, type });
    res.status(201).json({ message: "User added successfully", user });
    return;
  } catch (error) {
    console.error("Add user error:", error);
    res.status(500).json({ message: "Internal server error" });
    return;
  }
};

const updateUserController = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, type } = req.body;
    const user = await User.findByPk(id);
    if (!user) {
      res.status(404).json({ message: "User not found" });
      return;
    }
    await user.update({ name, type });
    res.status(200).json({ message: "User updated successfully", user });
    return;
  } catch (error) {
    console.error("Update user error:", error);
    res.status(500).json({ message: "Internal server error" });
    return;
  }
};

const deleteUserController = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const user = await User.findByPk(id);
    if (!user) {
      res.status(404).json({ message: "User not found" });
      return;
    }
    await user.destroy();
    res.status(200).json({ message: "User deleted successfully" });
    return;
  } catch (error) {
    console.error("Delete user error:", error);
    res.status(500).json({ message: "Internal server error" });
    return;
  }
};

export {
  getAllUsersController,
  addUserController,
  updateUserController,
  deleteUserController,
};
