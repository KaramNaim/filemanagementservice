import { Router } from "express";
import { getAll, getContent } from "../controllers/s3Bucket.controller";
import { authenticateAdmin } from "../middlewares/authenticateToken";

const router = Router();

/**
 * @swagger
 * /api/buckets:
 *   get:
 *     summary: Get all buckets
 *     description: Retrieve a list of all buckets, including their non-deleted API keys.
 *     tags:
 *       - Buckets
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
 *         description: A list of buckets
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
 *                     $ref: '#/components/schemas/S3Bucket'
 *       401:
 *         description: Unauthorized
 */
router.get("/", authenticateAdmin, getAll);

/**
 * @swagger
 * /api/buckets/{uuid}/content:
 *   get:
 *     summary: Get bucket content
 *     description: Retrieve a list of all files and folders in a bucket.
 *     tags:
 *       - Buckets
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: uuid
 *         schema:
 *           type: string
 *         required: true
 *         description: Bucket UUID
 *     responses:
 *       200:
 *         description: A list of files and folders
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 files:
 *                   type: array
 *                   items:
 *                     type: string
 *                 folders:
 *                   type: array
 *                   items:
 *                     type: string
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Bucket not found
 *       500:
 *         description: Internal Server Error
 */
router.get("/:uuid/content", authenticateAdmin, getContent);

export default router;
