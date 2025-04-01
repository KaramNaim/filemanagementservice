import { Router } from "express";
import {
  add,
  update,
  remove,
  get,
  getAll,
} from "../controllers/client.controller";
import { authenticateAdmin } from "../middlewares/authenticateToken";

const router = Router();

/**
 * @swagger
 * /api/clients:
 *   get:
 *     summary: Get all clients
 *     description: Retrieve a list of all clients, including their non-deleted API keys.
 *     tags:
 *       - Clients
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
 *         description: A list of clients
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
 *                     $ref: '#/components/schemas/Client'
 *       401:
 *         description: Unauthorized
 */
router.get("/", authenticateAdmin, getAll);

/**
 * @swagger
 * /api/clients/{uuid}:
 *   get:
 *     summary: Get a specific client by UUID
 *     description: Retrieve a client's details along with all their non-deleted API keys.
 *     tags:
 *       - Clients
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: uuid
 *         required: true
 *         schema:
 *           type: string
 *         description: UUID of the client
 *     responses:
 *       200:
 *         description: Client found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Client'
 *       404:
 *         description: Client not found
 */
router.get("/:uuid", authenticateAdmin, get);

/**
 * @swagger
 * /api/clients:
 *   post:
 *     summary: Add a new client
 *     description: Creates a new client in the system.
 *     tags:
 *       - Clients
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Client'
 *     responses:
 *       201:
 *         description: Client created successfully
 *       400:
 *         description: Invalid request
 */
router.post("/", authenticateAdmin, add);

/**
 * @swagger
 * /api/clients/{uuid}:
 *   put:
 *     summary: Update a client
 *     description: Modify the details of an existing client.
 *     tags:
 *       - Clients
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: uuid
 *         required: true
 *         schema:
 *           type: string
 *         description: UUID of the client
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Client'
 *     responses:
 *       200:
 *         description: Client updated successfully
 *       400:
 *         description: Invalid request
 *       404:
 *         description: Client not found
 */
router.put("/:uuid", authenticateAdmin, update);

/**
 * @swagger
 * /api/clients/{uuid}:
 *   delete:
 *     summary: Delete a client
 *     description: Marks a client as deleted and removes their API keys.
 *     tags:
 *       - Clients
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: uuid
 *         required: true
 *         schema:
 *           type: string
 *         description: UUID of the client
 *     responses:
 *       200:
 *         description: Client deleted successfully
 *       404:
 *         description: Client not found
 */
router.delete("/:uuid", authenticateAdmin, remove);

export default router;
