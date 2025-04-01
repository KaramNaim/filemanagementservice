import { connectDB_PG } from "./config/db-postgres";
import app from "./app";
// import awsServerlessExpress from "aws-serverless-express";
import serverless from "serverless-http";

// Ensure the DB is connected before handling requests
let isDbConnected = false;

// const server = awsServerlessExpress.createServer(app);

// @ts-ignore
export const handler = async (event, context) => {
  if (!isDbConnected) {
    await connectDB_PG();
    isDbConnected = true;
  }
  // return awsServerlessExpress.proxy(server, event, context);
  return serverless(app)(event, context);
};
