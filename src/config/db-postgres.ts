import { Sequelize } from "sequelize";
import {
  defineUserModel,
  User,
  defineClientModel,
  defineClientAssociations,
  defineApiKeyModel,
  defineApiKeyAssociations,
  defineS3BucketModel,
  defineS3BucketAssociations,
  defineFileModel,
  defineFileAssociations,
} from "../models";
import { UserType } from "../constants";
import { DB_NAME, DB_USER, DB_PASSWORD, DB_HOST, DB_PORT, DB_SSL } from "./env";

const sequelize = new Sequelize(DB_NAME!, DB_USER!, DB_PASSWORD, {
  host: DB_HOST,
  port: Number(DB_PORT),
  dialect: "postgres",
  logging: false, // Disable logging; set to true for debugging SQL queries
  define: {
    timestamps: true, // Automatically add createdAt and updatedAt fields
  },
  dialectOptions: {
    ssl:
      DB_SSL === "true"
        ? { require: true, rejectUnauthorized: false }
        : undefined,
  },
});

const connectDB_PG = async () => {
  try {
    await sequelize.authenticate();
    console.log("✅ Database connected successfully.");

    await defineFileModel(sequelize);
    await defineUserModel(sequelize);
    await defineClientModel(sequelize);
    await defineApiKeyModel(sequelize);
    await defineS3BucketModel(sequelize);

    await defineFileAssociations();
    await defineClientAssociations();
    await defineApiKeyAssociations();
    await defineS3BucketAssociations();

    await sequelize.sync();
    await ensureDefaultUser();
    console.log("✅ Database synchronized.");
  } catch (error) {
    console.error("❌ Unable to connect to the database:", error);
    process.exit(1);
  }
};

// Ensure a default user exists
async function ensureDefaultUser() {
  try {
    const userCount = await User.count();

    if (userCount === 0) {
      console.log("No users found, creating a default admin user...");

      await User.create({
        name: "Admin",
        email: "admin@mojo.com.lb",
        password: "ppjesUO33S",
        type: UserType.ADMIN,
      });

      console.log("Default admin user created successfully.");
    } else {
      console.log("Users already exist, skipping default user creation.");
    }
  } catch (error) {
    console.error("Error ensuring default user:", error);
  }
}

export { sequelize, connectDB_PG };
