import { Router } from "express";

import { authenticate } from "../middleware/auth";
import {
  getAllUsersController,
  addUserController,
  deleteUserController,
  updateUserController,
} from "../controllers/user.controller";
import { isAdmin } from "../middleware/isAdmin";

const router = Router();

router.get("/getAll", authenticate, isAdmin, getAllUsersController);
router.post("/add", authenticate, isAdmin, addUserController);
router.put("/update/:id", authenticate, isAdmin, updateUserController);
router.delete("/delete/:id", authenticate, isAdmin, deleteUserController);

export { router as userRoutes };
