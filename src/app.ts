import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import swaggerJSDoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";

import { swaggerDefinition } from "./config/swagger";

import routes from "./routes";
import errorHandler from "./middlewares/errorHandler";

const app = express();

// Middleware
app.use(express.json());
app.use(cors());
app.use(helmet());
app.use(morgan("dev"));
// Error Handling Middleware
app.use(errorHandler);

// Routes
app.use("/api", routes);

app.get("/test", (req, res) => {
  res.json({ message: "Hello from AWS Lambda!" });
});

// Error Handling
app.use(
  (
    err: Error,
    req: express.Request,
    res: express.Response,
    next: express.NextFunction
  ) => {
    console.error(err.stack);
    res.status(500).json({ error: "Internal Server Error" });
  }
);

// Options for Swagger docs
const swaggerOptions = {
  swaggerDefinition,
  apis: ["./src/routes/*.ts"], // Adjust this to match your API files
};

const swaggerSpec = swaggerJSDoc(swaggerOptions);

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.get('/swagger', (req, res) => {
  res.json(swaggerSpec);  // This serves the raw Swagger JSON file
});

export default app;
