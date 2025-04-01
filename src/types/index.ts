import { Request } from "express";
import { ApiKey } from "../models";

declare module "express" {
  export interface Request {
    apiKey?: ApiKey;
  }
}

export interface GetFilteredParams {
  filters?: Record<string, any>; // Filters object can have any keys with dynamic values
  page?: number; // Current page number (1-based)
  pageSize?: number; // Number of items per page
  order?: string; // Field to order by (default is createdAt)
  orderDirection?: "asc" | "desc"; // Direction of sorting (asc or desc)
}

export interface GetFilteredResponse {
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  data: any[];
}
