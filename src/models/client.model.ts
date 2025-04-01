import { DataTypes, Sequelize, Model } from "sequelize";
import { ApiKey, S3Bucket, File } from ".";
import { TableNames } from "../constants";

export class Client extends Model {
  public id!: number;
  public uuid!: string;
  public name!: string;
  public email!: string;
  public apiKeys!: ApiKey[];
  public s3buckets!: S3Bucket[];
}

export const defineClientModel = async (sequelize: Sequelize) => {
  Client.init(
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
      email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: {
          isEmail: true, // Ensures valid email format
        },
      },
    },
    {
      sequelize,
      tableName: TableNames.CLIENTS,
      timestamps: true, // Enables createdAt and updatedAt
      paranoid: true, // Enables soft delete (deletedAt field)
      hooks: {
        afterCreate: async (client: Client) => {
          const clientUuid = client.getDataValue("uuid");
          try {
            // Store API key in the ApiKey table
            await ApiKey.create({
              clientUuid,
            });

            console.log(
              `API Key generated for client ${client.getDataValue("name")}`
            );
          } catch (error) {
            console.error("Error generating API Key:", error);
          }

          // Create S3 Bucket for the client
          try {
            const bucketName = `client-bucket-${clientUuid.split("-")[0]}`;
            await S3Bucket.create({ name: bucketName, clientUuid });
          } catch (error) {
            console.error("Error Creating bucket:", error);
          }
        },
        beforeDestroy: async (client: Client) => {
          await ApiKey.destroy({
            where: { clientUuid: client.getDataValue("uuid") },
          });
          await S3Bucket.destroy({
            where: { clientUuid: client.getDataValue("uuid") },
          });
        },
      },
    }
  );

  return Client;
};

// Define association
export const defineClientAssociations = async () => {
  Client.hasMany(File, { foreignKey: "clientUuid", as: "files" });
  Client.hasMany(ApiKey, { foreignKey: "clientUuid", as: "apiKeys" });
  Client.hasMany(S3Bucket, { foreignKey: "clientUuid", as: "s3Buckets" });
};
