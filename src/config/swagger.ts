import { S3Bucket } from "../models";
import { SERVER_URL } from "./env";

export const swaggerDefinition = {
  openapi: "3.0.0",
  info: {
    title: "File Management Swrvice API",
    version: "1.0.0",
    description: "API to manage services",
  },
  components: {
    securitySchemes: {
      BearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
      },
    },
    schemas: {
      User: {
        type: "object",
        properties: {
          uuid: {
            type: "string",
            format: "uuid",
            example: "550e8400-e29b-41d4-a716-446655440000",
          },
          name: {
            type: "string",
            example: "John Doe",
          },
          email: {
            type: "string",
            format: "email",
            example: "john.doe@example.com",
          },
          type: {
            type: "string",
            enum: ["EXTERNAL", "INTERNAL", "ADMIN"],
            example: "EXTERNAL",
          },
          deletedAt: {
            type: "string",
            format: "date-time",
            nullable: true,
            example: null,
          },
          createdAt: {
            type: "string",
            format: "date-time",
            example: "2025-02-23T10:15:30Z",
          },
          updatedAt: {
            type: "string",
            format: "date-time",
            example: "2025-02-23T10:15:30Z",
          },
        },
      },
      UserCreate: {
        type: "object",
        required: ["name", "email", "password", "type"],
        properties: {
          name: { type: "string", example: "John Doe" },
          email: {
            type: "string",
            format: "email",
            example: "john.doe@example.com",
          },
          password: {
            type: "string",
            format: "password",
            example: "strongpassword123",
          },
          type: {
            type: "string",
            enum: ["EXTERNAL", "INTERNAL", "ADMIN"],
            example: "EXTERNAL",
          },
        },
      },
      UserUpdate: {
        type: "object",
        properties: {
          name: { type: "string", example: "John Doe" },
          email: {
            type: "string",
            format: "email",
            example: "john.doe@example.com",
          },
          type: {
            type: "string",
            enum: ["EXTERNAL", "INTERNAL", "ADMIN"],
            example: "ADMIN",
          },
        },
      },
      UserLogin: {
        type: "object",
        required: ["email", "password"],
        properties: {
          email: {
            type: "string",
            format: "email",
            example: "john.doe@example.com",
          },
          password: {
            type: "string",
            format: "password",
            example: "strongpassword123",
          },
        },
      },
      AuthResponse: {
        type: "object",
        properties: {
          accessToken: { type: "string", example: "eyJhbGciOiJIUzI1NiIsIn..." },
          user: { $ref: "#/components/schemas/User" },
        },
      },
      Client: {
        type: "object",
        properties: {
          uuid: {
            type: "string",
            format: "uuid",
            example: "550e8400-e29b-41d4-a716-446655440000",
          },
          name: {
            type: "string",
            example: "Client XYZ",
          },
          email: {
            type: "string",
            format: "email",
            example: "client@example.com",
          },
          deletedAt: {
            type: "string",
            format: "date-time",
            nullable: true,
            example: null,
          },
          createdAt: {
            type: "string",
            format: "date-time",
            example: "2025-02-23T10:15:30Z",
          },
          updatedAt: {
            type: "string",
            format: "date-time",
            example: "2025-02-23T10:15:30Z",
          },
          apiKeys: {
            type: "array",
            items: { $ref: "#/components/schemas/ApiKey" },
          },
          s3Buckets: {
            type: "array",
            items: { $ref: "#/components/schemas/S3Bucket" },
          },
        },
      },
      S3Bucket: {
        type: "object",
        properties: {
          uuid: {
            type: "string",
            format: "uuid",
            example: "550e8400-e29b-41d4-a716-446655440001",
          },
          clientUuid: {
            type: "string",
            format: "uuid",
            example: "550e8400-e29b-41d4-a716-446655440000",
          },
          name: {
            type: "string",
            example: "client-bucket-0d46aae0",
          },
          deletedAt: {
            type: "string",
            format: "date-time",
            nullable: true,
            example: null,
          },
          createdAt: {
            type: "string",
            format: "date-time",
            example: "2025-02-23T10:15:30Z",
          },
          updatedAt: {
            type: "string",
            format: "date-time",
            example: "2025-02-23T10:15:30Z",
          },
        },
      },
      ApiKey: {
        type: "object",
        properties: {
          uuid: {
            type: "string",
            format: "uuid",
            example: "550e8400-e29b-41d4-a716-446655440001",
          },
          clientUuid: {
            type: "string",
            format: "uuid",
            example: "550e8400-e29b-41d4-a716-446655440000",
          },
          key: {
            type: "string",
            example:
              "k_aeef0bc1ba1b7d89ad98f9ba7a02e7f8a541a7a7421ac1ffb64d5d4c5abf2b3a",
          },
          deletedAt: {
            type: "string",
            format: "date-time",
            nullable: true,
            example: null,
          },
          createdAt: {
            type: "string",
            format: "date-time",
            example: "2025-02-23T10:15:30Z",
          },
          updatedAt: {
            type: "string",
            format: "date-time",
            example: "2025-02-23T10:15:30Z",
          },
        },
      },

      File: {
        type: "object",
        properties: {
          id: {
            type: "string",
            format: "uuid",
            description: "Unique identifier for the file.",
          },
          name: {
            type: "string",
            description: "Name of the file.",
          },
          extension: {
            type: "string",
            description: "File extension (e.g., jpg, png, pdf).",
          },
          type: {
            type: "string",
            description: "Type of the file.",
          },
          mimeType: {
            type: "string",
            description:
              "MIME type of the file (e.g., image/png, application/pdf).",
          },
          size: {
            type: "integer",
            format: "int64",
            description: "Size of the file in bytes.",
          },
          path: {
            type: "string",
            description: "Path where the file is stored.",
          },
          bucket: {
            type: "string",
            description: "Storage bucket where the file is located.",
          },
          version: {
            type: "integer",
            description: "Version of the file for tracking changes.",
          },
          isEncrypted: {
            type: "boolean",
            description: "Indicates if the file is encrypted.",
          },
          isPublic: {
            type: "boolean",
            description: "Indicates if the file is publicly accessible.",
          },
          isArchived: {
            type: "boolean",
            description: "Indicates if the file is archived.",
          },
          createdAt: {
            type: "string",
            format: "date-time",
            description: "Timestamp when the file was created.",
          },
          updatedAt: {
            type: "string",
            format: "date-time",
            description: "Timestamp when the file was last updated.",
          },
          createdBy: {
            type: "string",
            format: "uuid",
            description: "ID of the user who created the file.",
          },
          updatedBy: {
            type: "string",
            format: "uuid",
            description: "ID of the user who last updated the file.",
          },
        },
        required: [
          "id",
          "name",
          "extension",
          "type",
          "mimeType",
          "size",
          "path",
          "bucket",
          "createdAt",
          "updatedAt",
          "createdBy",
        ],
      },
    },
  },
  servers: [{ url: SERVER_URL }], // Update with your API URL
};

export default { swaggerDefinition };
