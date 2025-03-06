import swaggerUi from "swagger-ui-express";
import { Express } from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const swaggerFilePath = path.join(__dirname, "swagger.json");
const swaggerDocument = JSON.parse(fs.readFileSync(swaggerFilePath, "utf-8"));

/**
 * Setup Swagger UI for the application.
 * @param app - Express application instance
 */
export const setupSwagger = (app: Express) => {
  // ✅ Serve the Swagger JSON file
  app.get("/swagger.json", (_req, res) => {
    res.setHeader("Content-Type", "application/json");
    res.send(swaggerDocument);
  });

  // ✅ Define Swagger UI options explicitly
  const swaggerUiOptions = {
    swaggerOptions: {
      url: "/swagger.json",
      urls: [
        {
          url: "/swagger.json",
          name: "API Documentation",
        },
      ],
    },
  };

  // ✅ Setup Swagger UI
  app.use(
    "/api-docs",
    swaggerUi.serve,
    swaggerUi.setup(swaggerDocument, swaggerUiOptions)
  );
  console.log("✅ Swagger Docs available at http://localhost:3001/api-docs");
};
