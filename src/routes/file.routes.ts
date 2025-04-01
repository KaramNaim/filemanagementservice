import { Router } from "express";
import { upload } from "../config/multer";
import { uploadFile, getUrl, getInfo, getContent, getAll } from "../controllers/file.controller";
import { authenticateApiKey } from "../middlewares/authenticateApiKey";
import { allowedFilesLength } from "../constants";

const router = Router();

/**
 * @swagger
 * /api/files/upload:
 *   post:
 *     summary: Upload a file to S3
 *     tags:
 *       - Files
 *     security:
 *       - ApiKeyAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *               files:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       200:
 *         description: File uploaded successfully
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.post(
  "/upload",
  authenticateApiKey,
  upload.fields([
    { name: "file", maxCount: 1 },
    { name: "files", maxCount: allowedFilesLength },
  ]),
  uploadFile
);

/**
 * @swagger
 * /api/files/info/{uuid}:
 *   get:
 *     summary: Get file metadata
 *     tags:
 *       - Files
 *     security:
 *       - ApiKeyAuth: []
 *     parameters:
 *       - name: uuid
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: File metadata retrieved successfully
 *       404:
 *         description: File not found
 *       401:
 *         description: Unauthorized
 */
router.get("/info/:uuid", authenticateApiKey, getInfo);

/**
 * @swagger
 * /api/files/url/{uuid}:
 *   get:
 *     summary: Get a pre-signed URL for the file
 *     tags:
 *       - Files
 *     security:
 *       - ApiKeyAuth: []
 *     parameters:
 *       - name: uuid
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Pre-signed URL returned successfully
 *       404:
 *         description: File not found
 *       401:
 *         description: Unauthorized
 */
router.get("/url/:uuid", authenticateApiKey, getUrl);

/**
 * @swagger
 * /api/files/content/{uuid}:
 *   get:
 *     summary: Get the raw file content
 *     tags:
 *       - Files
 *     parameters:
 *       - name: uuid
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: File content returned successfully
 *       404:
 *         description: File not found
 */
router.get("/content/:uuid", getContent);

/**
 * @swagger
 * /api/files/path:
 *   get:
 *     summary: Get content of a path
 *     description: Retrieve a list of all files filtered
 *     tags:
 *       - Files
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *         description: Page number for pagination
 *       - in: query
 *         name: pageSize
 *         schema:
 *           type: integer
 *         description: Number of results per page
 *       - in: query
 *         name: order
 *         schema:
 *           type: string
 *         description: Field to order by (e.g., createdAt)
 *       - in: query
 *         name: orderDirection
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *         description: Sorting direction
 *     responses:
 *       200:
 *         description: A list of files
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 total:
 *                   type: integer
 *                 page:
 *                   type: integer
 *                 pageSize:
 *                   type: integer
 *                 totalPages:
 *                   type: integer
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/File'
 *       401:
 *         description: Unauthorized
 */
router.get("/path", getAll);

export default router;
