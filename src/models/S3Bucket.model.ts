import { DataTypes, Sequelize, Model } from "sequelize";
import { TableNames } from "../constants";
import { createBucket } from "../utils/s3-buckets";
import { Client, File } from ".";

export class S3Bucket extends Model {
  public id!: number;
  public uuid!: string;
  public name!: string;

  public static async addBucketToS3({ bucketName }: { bucketName: string }) {
    try {
      await createBucket({
        bucketName,
      });
    } catch (error) {
      console.error("Error Creating bucket:", error);
    }
  }
}

export const defineS3BucketModel = async (sequelize: Sequelize) => {
  S3Bucket.init(
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        unique: true,
        allowNull: false,
      },
      uuid: {
        type: DataTypes.UUID,
        primaryKey: true, // Set as primary key
        defaultValue: DataTypes.UUIDV4, // Auto-generate UUID
        allowNull: false,
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      clientUuid: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: TableNames.CLIENTS,
          key: "uuid",
        },
        onDelete: "CASCADE",
      },
    },
    {
      sequelize,
      tableName: TableNames.S3BUCKETS,
      timestamps: true, // Enables createdAt and updatedAt
      paranoid: true, // Enables soft delete (deletedAt field)
      hooks: {
        afterCreate: async (bucket: S3Bucket) => {
          try {
            // Create Bucket in AWS S3
            await S3Bucket.addBucketToS3({
              bucketName: bucket.getDataValue("name"),
            });

            console.log(`S3 Bucket Created`);
          } catch (error) {
            console.error("Error creating S3 Bucket:", error);
          }
        },
      },
    }
  );

  return S3Bucket;
};

// Define association
export const defineS3BucketAssociations = async () => {
  S3Bucket.belongsTo(Client, { foreignKey: "clientUuid", as: "client" });
  S3Bucket.hasMany(File, { foreignKey: "providerUuid", as: "files" });
};
