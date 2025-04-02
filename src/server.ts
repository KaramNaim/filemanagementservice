import { connectDB_PG } from "./config/db-postgres";
import app from "./app";
import serverless from "serverless-http";

// Ensure the DB is connected before handling requests
let isDbConnected = false;

// Check if running in AWS Lambda or locally
if (process.env.NODE_ENV !== "lambda") {
  (async () => {
    await connectDB_PG();
    isDbConnected = true;
    const PORT = process.env.APP_PORT || 3000;

    console.log(`PORT:${PORT}`);
    app.listen(PORT, () => {
      console.log(`Server is running on http://localhost:${PORT}`);
    });
  })();
}

// @ts-ignore
export const handler = async (event, context) => {
  if (!isDbConnected) {
    await connectDB_PG();
    isDbConnected = true;
  }
  // return awsServerlessExpress.proxy(server, event, context);
  return serverless(app)(event, context);
};
