import { Router, Request, Response } from "express";
import authRoutes from "./auth.routes";
import filesRoutes from "./file.routes";
import clientRoutes from "./client.routes";
import s3BuketsRoutes from "./s3bucket.routes";

const router = Router();

router.get("/", (req: Request, res: Response) => {
  res.status(200).send("Welcome to File Management Service v1");
});

router.use("/auth", authRoutes);
router.use("/files", filesRoutes);
router.use("/clients", clientRoutes);
router.use("/buckets", s3BuketsRoutes);

export default router;
