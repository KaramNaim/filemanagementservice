import crypto from "crypto";
import { GetFilteredParams, GetFilteredResponse } from "../types";
import { generateDynamicFilters } from "../utils/filters";
import { getFileCategory, getFileExtension } from "../utils/files";
import { File, Client, S3Bucket } from "../models";
import { StorageProvider, Visibility } from "../constants";
import { uploadFile, getFilePrivateURL } from "../utils/s3-buckets";
import { getClient } from "./client.service";

import { SH_AWS_REGION } from "../config/env";

export const uploadFileService = async ({
  clientUuid,
  apiKeyUuid, // uuid of apiKey used to upload file
  files,
  folderPath = "",
  options = {},
}: {
  clientUuid: string;
  apiKeyUuid: string;
  files: Express.Multer.File[];
  folderPath: string;
  options: any;
}): Promise<File[]> => {
  const client = await getClient({ uuid: clientUuid });
  if (!client) {
    throw new Error("Client not found");
  }
  const bucketName = client.s3Buckets?.[0]?.name;
  const providerUuid = client.s3Buckets?.[0]?.uuid;
  const isPublic = options.public as boolean;

  return Promise.all(
    files.map(async (file) => {
      try {
        const extension = getFileExtension(file.originalname);
        const key = `${isPublic ? "public/" : ""}${folderPath}/${crypto.randomUUID()}.${extension}`;
        const mimeType = file.mimetype;
        const type = getFileCategory(mimeType);
        const checksum = crypto
          .createHash("sha256")
          .update(file.buffer)
          .digest("hex");

        // Upload file to S3
        await uploadFile({
          bucketName,
          key,
          body: file.buffer,
          contentType: mimeType,
        });

        const s3Url = `https://${bucketName}.s3.${SH_AWS_REGION}.amazonaws.com/${key}`;

        // Save file details in the database
        return await createFile({
          key,
          clientUuid: client.uuid,
          providerUuid,
          privateUrl: s3Url,
          publicUrl: isPublic ? s3Url : undefined,
          url: s3Url,
          storageProvider: StorageProvider.S3,
          path: folderPath,
          originalName: file.originalname,
          size: file.size,
          extension,
          mimeType,
          type,
          metadata: { uploadedBy: apiKeyUuid },
          isDownloadable: true,
          visibility: isPublic ? Visibility.PUBLIC : Visibility.PRIVATE,
          expiresAt: null,
          isEncrypted: false,
          checksum,
        });
      } catch (error) {
        console.error(`Error uploading file ${file.originalname}:`, error);
        throw error;
      }
    })
  );
};

export const getFileUrl = async ({ uuid }: { uuid: string }) => {
  try {
    const file = await getFile({ uuid });

    if (!file) {
      throw new Error("File not found");
    }

    return file.isPublic
      ? file.publicUrl
      : await getFilePrivateURL({
          bucketName: file.s3Bucket?.name,
          key: file.key,
        });
  } catch (error) {
    throw error;
  }
};

export const getFileInfo = async ({ uuid }: { uuid: string }) => {
  try {
    const file = await File.findOne({
      where: {
        uuid,
      },
      include: [
        {
          model: Client,
          as: "client",
          required: true,
        },
        {
          model: S3Bucket,
          as: "s3Bucket",
          required: true,
        },
      ],
    });

    if (!file) {
      throw new Error("File not found");
    }

    const {
      url,
      publicUrl,
      isPublic,
      originalName,
      size,
      mimeType,
      isDownloadable,
    } = await file?.toJSONWithUrl();

    return {
      uuid,
      url,
      publicUrl,
      isPublic,
      originalName,
      size,
      mimeType,
      isDownloadable,
    };
  } catch (error) {
    throw error;
  }
};

export const getFile = async ({ uuid }: { uuid: string }) => {
  try {
    const file = await File.findOne({
      where: {
        uuid,
      },
      include: [
        {
          model: Client,
          as: "client",
          required: true,
        },
        {
          model: S3Bucket,
          as: "s3Bucket",
          required: true,
        },
      ],
    });

    if (!file) {
      throw new Error("File not found");
    }

    return await file?.toJSONWithUrl();
  } catch (error) {
    throw error;
  }
};

export const getFiles = async ({
  filters = {},
  page = 0,
  pageSize = 10,
  order = "createdAt",
  orderDirection = "desc",
}: GetFilteredParams): Promise<GetFilteredResponse> => {
  try {
    const offset = page * pageSize; // Calculate offset for pagination

    // Generate dynamic where clause based on filters
    const whereClause: any = generateDynamicFilters(File, filters);

    // Ensure valid order field
    const validOrderFields = ["name", "createdAt", "updatedAt"];
    if (!validOrderFields.includes(order)) {
      order = "createdAt"; // Default to createdAt if invalid field is passed
    }

    const { count, rows } = await File.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: Client,
          as: "client",
          required: true,
        },
      ],
      limit: pageSize === -1 ? undefined : pageSize,
      offset: offset,
      order: [[order, orderDirection]], // Dynamic ordering
      distinct: true,
    });

    const filesWithUrls = await Promise.all(
      rows.map((file) => file.toJSONWithUrl())
    );

    return {
      total: count,
      page,
      pageSize,
      totalPages: Math.ceil(count / pageSize),
      data: filesWithUrls,
    };
  } catch (error) {
    throw error;
  }
};

export const createFile = async ({
  key,
  clientUuid,
  providerUuid,
  url,
  publicUrl,
  privateUrl,
  storageProvider = StorageProvider.S3,
  path = "",
  originalName,
  size,
  extension,
  mimeType,
  type,
  metadata = {},
  isDownloadable = true,
  visibility = Visibility.PRIVATE,
  expiresAt,
  isEncrypted = false,
  encryptionKeyId = null,
  checksum,
}: Partial<File>) => {
  try {
    const newFile = await File.create({
      key,
      clientUuid,
      providerUuid,
      url,
      publicUrl,
      privateUrl,
      storageProvider,
      path,
      originalName,
      size,
      extension,
      mimeType,
      type,
      metadata,
      isDownloadable,
      visibility,
      expiresAt,
      isEncrypted,
      encryptionKeyId,
      checksum,
    });

    const file = await getFile({
      uuid: newFile.getDataValue("uuid"),
    });
    return file;
  } catch (error) {
    throw error;
  }
};

export const updateFile = async ({
  uuid,
  updateData,
}: {
  uuid: string;
  updateData: Partial<File>;
}) => {
  try {
    const file = await File.findOne({
      where: {
        uuid,
      },
    });
    if (!file) {
      throw new Error("File not found");
    }

    await file.update(updateData);
    return file;
  } catch (error) {
    throw error;
  }
};

export const deleteFile = async ({ uuid }: { uuid: string }) => {
  try {
    const file = await File.findOne({
      where: {
        uuid,
      },
    });
    if (!file) {
      throw new Error("File not found");
    }

    await file.destroy();
    return { message: "File deleted successfully" };
  } catch (error) {
    throw error;
  }
};
