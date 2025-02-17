import { Op } from "sequelize";
import { Request, Response } from "express";
import { User } from "../models/user.model";

const getAllUsersController = async (req: Request, res: Response) => {
  try {
    const users = await User.findAll({
      where: { id: { [Op.ne]: req.user.id } },
    });

    res.status(200).json({ users });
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
