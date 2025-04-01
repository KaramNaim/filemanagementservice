import dotenv from "dotenv";

dotenv.config({ override: true });

export const {
  PORT,
  NODE_ENV,
  SERVER_URL,
  JWT_SECRET,
  JWT_EXPIRES_IN,
  DB_NAME,
  DB_USER,
  DB_PASSWORD,
  DB_HOST,
  DB_PORT,
  DB_SSL,
  SH_AWS_ACCESS_KEY_ID,
  SH_AWS_SECRET_ACCESS_KEY,
  SH_AWS_REGION,
} = process.env;
