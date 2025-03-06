import { Sequelize } from "sequelize";
import dotenv from "dotenv";
import { defineUserModel, User } from "../models";
import { defineFileModel, File } from "../models/file.model";

dotenv.config();

// Destructure environment variables
const { DB_NAME, DB_USER, DB_PASSWORD, DB_HOST, DB_PORT, DB_SSL } = process.env;

// Initialize Sequelize with PostgreSQL connection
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

// Test the database connection
const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log("✅ Database connected successfully.");
  } catch (error) {
    console.error("❌ Unable to connect to the database:", error);
    process.exit(1);
  }
};

// Define models
const initModels = async () => {
  await connectDB();
  await defineUserModel(sequelize);
  await defineFileModel(sequelize);

  // Ensure associations are set after initialization
  User.hasMany(File, { foreignKey: "userId", as: "files" }); // Ensure this runs after both models exist
  File.belongsTo(User, { foreignKey: "userId", as: "user" });

  // Sync database
  await sequelize.sync();
  await ensureDefaultUser(); // Creates tables if they do not exist
  console.log("✅ Database synchronized.");
};

// Ensure a default user exists
async function ensureDefaultUser() {
  try {
    const userCount = await User.count();

    if (userCount === 0) {
      console.log("No users found, creating a default admin user...");

      await User.create({
        name: "Admin",
        type: "admin",
      });

      console.log("Default admin user created successfully.");
    } else {
      console.log("Users already exist, skipping default user creation.");
    }
  } catch (error) {
    console.error("Error ensuring default user:", error);
  }
}

// Initialize models and ensure the database is ready
// initModels().then(() => ensureDefaultUser());

export { sequelize, connectDB, ensureDefaultUser, initModels };
