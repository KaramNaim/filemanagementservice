import { Client, ApiKey, S3Bucket } from "../models";
import { generateDynamicFilters } from "../utils/filters";
import { GetFilteredParams, GetFilteredResponse } from "../types";

/**
 * Retrieves a client based on the provided API key.
 * @param apiKey The API key provided by the client.
 * @returns The client associated with the API key, or null if not found.
 */
export const getClientFromApiKey = async ({
  apiKey,
}: {
  apiKey: string;
}): Promise<Object | null> => {
  try {
    // Find API key record
    const apiKeyRecord = await ApiKey.findOne({
      where: { key: apiKey },
      include: [{ model: Client, as: "client" }],
    });
    const apiKeyData = apiKeyRecord?.toJSON();
    const client = apiKeyData?.client;
    // If API key is not found, return null
    if (!client) {
      return null;
    }

    return apiKeyData; 
  } catch (error) {
    console.error("Error retrieving client from API key:", error);
    return null;
  }
};

/**
 * Retrieves a client by their UUID, including all active (not deleted) API keys.
 * @param uuid The client's unique identifier
 * @returns The client details with associated API keys
 */
export const getClient = async ({ uuid }: { uuid: string }) => {
  try {
    const client = await Client.findOne({
      where: {
        uuid,
      },
      include: [
        {
          model: ApiKey,
          as: "apiKeys",
          required: false, // If no API keys exist, still return the client
        },
        {
          model: S3Bucket,
          as: "s3Buckets",
          required: false, // If no API keys exist, still return the client
        },
      ],
    });

    if (!client) {
      throw new Error("Client not found");
    }

    return client?.toJSON();
  } catch (error) {
    throw error;
  }
};

export const getClients = async ({
  filters = {},
  page = 0,
  pageSize = 10,
  order = "createdAt",
  orderDirection = "desc",
}: GetFilteredParams): Promise<GetFilteredResponse> => {
  try {
    const offset = page * pageSize; // Calculate offset for pagination

    // Generate dynamic where clause based on filters
    const whereClause: any = generateDynamicFilters(Client, filters);

    // Ensure valid order field
    const validOrderFields = ["name", "email", "createdAt", "updatedAt"];
    if (!validOrderFields.includes(order)) {
      order = "createdAt"; // Default to createdAt if invalid field is passed
    }

    const { count, rows } = await Client.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: ApiKey,
          as: "apiKeys",
          required: false,
        },
        {
          model: S3Bucket,
          as: "s3Buckets",
          required: false,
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

/**
 * Creates a new client and generates an associated API key.
 * @param name Client's name
 * @param email Client's email
 * @returns The created client with an API key
 */
export const createClient = async ({
  name,
  email,
}: {
  name: string;
  email: string;
}) => {
  try {
    // Create the client
    const newClient = await Client.create({ name, email });

    const client = await getClient({ uuid: newClient.getDataValue("uuid") });
    return client;
  } catch (error) {
    throw error;
  }
};

/**
 * Updates client details.
 * @param uuid The client's unique identifier
 * @param updateData Object containing fields to update (name, email, etc.)
 * @returns The updated client
 */
export const updateClient = async ({
  uuid,
  updateData,
}: {
  uuid: string;
  updateData: Partial<Client>;
}) => {
  try {
    const client = await Client.findOne({
      where: {
        uuid,
      },
    });
    if (!client) {
      throw new Error("Client not found");
    }

    await client.update(updateData);
    return client;
  } catch (error) {
    throw error;
  }
};

/**
 * Soft deletes a client (sets deletedAt).
 * @param uuid The client's unique identifier
 * @returns Success message
 */
export const deleteClient = async ({ uuid }: { uuid: string }) => {
  try {
    const client = await Client.findOne({
      where: {
        uuid,
      },
    });
    if (!client) {
      throw new Error("Client not found");
    }

    await client.destroy();
    return { message: "Client deleted successfully" };
  } catch (error) {
    throw error;
  }
};
