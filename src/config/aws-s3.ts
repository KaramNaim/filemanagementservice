import { S3 } from "@aws-sdk/client-s3";
import { SH_AWS_ACCESS_KEY_ID, SH_AWS_SECRET_ACCESS_KEY, SH_AWS_REGION } from "./env";

const s3 = new S3([{
  credentials: {
    accessKeyId: SH_AWS_ACCESS_KEY_ID,
    secretAccessKey: SH_AWS_SECRET_ACCESS_KEY,
  },
  region: SH_AWS_REGION,
}]);

export { s3 };
