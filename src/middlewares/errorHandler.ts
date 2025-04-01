import { Request, Response, NextFunction } from "express";

interface CustomError extends Error {
  name: string;
  stack?: string;
  message: string;
}

/**
 * This error handler sends all responses with a status code of 200
 * and includes the error code in the JSON response so developers can define their own error code list.
 */
function errorHandler(
  err: CustomError | string,
  req: Request,
  res: Response,
  next: NextFunction
) {
  //(err: Error, req: express.Request, res: express.Response, next: express.NextFunction
  console.error({
    message:
      typeof err === "string"
        ? err
        : err.message || err.name || "Unknown error",
    stack: err instanceof Error ? err.stack : undefined,
    data: {
      url: req?.url,
      params: req?.params,
      body: req?.body,
    },
  });
  res
    .status(500)
    .json({ message: typeof err === "string" ? err : err.message || err.name });
}

export default errorHandler;
