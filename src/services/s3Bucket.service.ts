import { Client, S3Bucket } from "../models";
import { generateDynamicFilters } from "../utils/filters";
import { GetFilteredParams, GetFilteredResponse } from "../types";
import { listBucketContents } from "../utils/s3-buckets";

export const getS3Bucket = async ({ uuid }: { uuid: string }) => {
  try {
    const s3Bucket = await Client.findOne({
      where: {
        uuid,
      },
      include: [
        {
          model: Client,
          as: "client",
          required: true,
        },
      ],
    });

    if (!s3Bucket) {
      throw new Error("S3Bucket not found");
    }

    return s3Bucket?.toJSON();
  } catch (error) {
    throw error;
  }
};

export const getS3Buckets = async ({
  filters = {},
  page = 0,
  pageSize = 10,
  order = "createdAt",
  orderDirection = "desc",
}: GetFilteredParams): Promise<GetFilteredResponse> => {
  try {
    const offset = page * pageSize; // Calculate offset for pagination

    // Generate dynamic where clause based on filters
    const whereClause: any = generateDynamicFilters(S3Bucket, filters);

    // Ensure valid order field
    const validOrderFields = ["name", "createdAt", "updatedAt"];
    if (!validOrderFields.includes(order)) {
      order = "createdAt"; // Default to createdAt if invalid field is passed
    }

    const { count, rows } = await S3Bucket.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: Client,
          as: "client",
          required: true,
        },
      ],
      limit: pageSize === -1 ? undefined: pageSize,
      offset: offset,
      order: [[order, orderDirection]], // Dynamic ordering
      distinct: true,
    });

    return {
      total: count,
      page,
      pageSize,
      totalPages: Math.ceil(count / pageSize),
      data: rows,
    };
  } catch (error) {
    throw error;
  }
};

export const createS3Bucket = async ({ name }: { name: string }) => {
  try {
    const newS3Bucket = await S3Bucket.create({ name });

    const s3Bucket = await getS3Bucket({
      uuid: newS3Bucket.getDataValue("uuid"),
    });
    return s3Bucket;
  } catch (error) {
    throw error;
  }
};

export const updateS3Bucket = async ({
  uuid,
  updateData,
}: {
  uuid: string;
  updateData: Partial<S3Bucket>;
}) => {
  try {
    const s3Bucket = await S3Bucket.findOne({
      where: {
        uuid,
      },
    });
    if (!s3Bucket) {
      throw new Error("s3Bucket not found");
    }

    await s3Bucket.update(updateData);
    return s3Bucket;
  } catch (error) {
    throw error;
  }
};

export const deleteS3Bucket = async ({ uuid }: { uuid: string }) => {
  try {
    const s3Bucket = await S3Bucket.findOne({
      where: {
        uuid,
      },
    });
    if (!s3Bucket) {
      throw new Error("S3Bucket not found");
    }

    await s3Bucket.destroy();
    return { message: "S3Bucket deleted successfully" };
  } catch (error) {
    throw error;
  }
};

export const getFolderContent = async ({
  bucketUuid,
  folderPath,
}: {
  bucketUuid: string;
  folderPath?: string;
}) => {
  try {
    const s3Bucket = await S3Bucket.findOne({
      where: {
        uuid: bucketUuid,
      },
    });
    if (!s3Bucket) {
      throw new Error("S3Bucket not found");
    }

    return await listBucketContents({
      bucketName: s3Bucket.getDataValue("name"),
      prefix: folderPath,
    });
  } catch (error) {
    throw error;
  }
};
