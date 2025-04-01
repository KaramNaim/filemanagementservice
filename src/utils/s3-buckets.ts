import { s3 } from "../config/aws-s3";
import {
  CreateBucketCommand,
  PutPublicAccessBlockCommand,
  PutObjectCommand,
  PutBucketPolicyCommand,
  ListObjectsV2Command,
  GetObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

/**
 * Disable block public access for a bucket.
 */
async function disableBlockPublicAccess({ bucketName }: { bucketName: string }) {
  const params = {
    Bucket: bucketName,
    PublicAccessBlockConfiguration: {
      BlockPublicPolicy: false,
    },
  };

  await s3.send(new PutPublicAccessBlockCommand(params));
}

/**
 * Create an S3 bucket and set up public access.
 */
export const createBucket = async ({ bucketName }: { bucketName: string }) => {
  try {
    await s3.send(new CreateBucketCommand({ Bucket: bucketName }));
    await disableBlockPublicAccess({ bucketName });
    console.log(`Public access block disabled for "${bucketName}".`);
    await createPublicFolder({ bucketName });
  } catch (error) {
    console.error("Error creating bucket:", error);
    throw error;
  }
};

/**
 * Create a "public/" folder in the S3 bucket.
 */
async function createPublicFolder({ bucketName }: { bucketName: string }) {
  try {
    await s3.send(
      new PutObjectCommand({
        Bucket: bucketName,
        Key: "public/",
      })
    );
    await applyBucketPublicFolderPolicy({ bucketName });
    console.log(`"public/" folder created successfully in "${bucketName}".`);
  } catch (error) {
    console.error("Error creating folder:", error);
    throw error;
  }
}

/**
 * Apply a public access policy to the "public/" folder.
 */
async function applyBucketPublicFolderPolicy({ bucketName }: { bucketName: string }) {
  const policy = {
    Version: "2012-10-17",
    Statement: [
      {
        Sid: "AllowPublicReadForPublicFolder",
        Effect: "Allow",
        Principal: "*",
        Action: "s3:GetObject",
        Resource: `arn:aws:s3:::${bucketName}/public/*`,
      },
    ],
  };

  try {
    await s3.send(
      new PutBucketPolicyCommand({
        Bucket: bucketName,
        Policy: JSON.stringify(policy),
      })
    );
    console.log(
      `Bucket policy applied to allow public access to "public/" folder in "${bucketName}".`
    );
  } catch (error) {
    console.error("Error applying bucket policy:", error);
    throw error;
  }
}

/**
 * List objects in an S3 bucket.
 */
export async function listBucketContents({
  bucketName,
  prefix = "",
}: {
  bucketName: string;
  prefix?: string;
}) {
  try {
    const response = await s3.send(
      new ListObjectsV2Command({
        Bucket: bucketName,
        Prefix: prefix,
        Delimiter: "/",
      })
    );

    return {
      files: response.Contents || [],
      folders: response.CommonPrefixes || [],
    };
  } catch (error) {
    console.error("Error listing bucket contents:", error);
    throw error;
  }
}

/**
 * Upload a file to S3.
 */
export async function uploadFile({
  bucketName,
  key,
  body,
  contentType,
}: {
  bucketName: string;
  key: string;
  body: Buffer;
  contentType: string;
}) {
  try {
    await s3.send(
      new PutObjectCommand({
        Bucket: bucketName,
        Key: key,
        Body: body,
        ContentType: contentType,
      })
    );

    console.log(`File uploaded successfully: ${key}`);
  } catch (error) {
    console.error("Error uploading file:", error);
    throw error;
  }
}

/**
 * Generate a signed URL to access a private file.
 */
export const getFilePrivateURL = async ({
  bucketName,
  key,
  expiresIn = 60,
}: {
  bucketName: string;
  key: string;
  expiresIn?: number;
}) => {
  try {
    const command = new GetObjectCommand({
      Bucket: bucketName,
      Key: key,
    });

    return await getSignedUrl(s3, command, { expiresIn });
  } catch (error) {
    console.error("Error generating signed URL:", error);
    throw error;
  }
};

/**
 * Get a readable stream for a file stored in S3.
 */
export const getFileStream = async ({
  bucketName,
  key,
}: {
  bucketName: string;
  key: string;
}) => {
  try {
    const response = await s3.send(
      new GetObjectCommand({
        Bucket: bucketName,
        Key: key,
      })
    );

    return response.Body; // This is a stream
  } catch (error) {
    console.error("Error retrieving file from S3:", error);
    throw error;
  }
};
