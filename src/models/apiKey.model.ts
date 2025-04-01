import { DataTypes, Sequelize, Model } from "sequelize";
import { Client } from ".";
import { TableNames } from "../constants";
import crypto from "crypto";

export class ApiKey extends Model {
  public id!: number;
  public uuid!: string;
  public clientUuid!: string; // Foreign key linking to Client
  public key!: string; // The API key itself
  public createdAt!: Date;
  public client!: Client;
  /**
   * Generates an API key based on the client's uuid and created date.
   */
  public static generateKey(
    uuid: string,
    clientUuid: string,
    createdAt: Date
  ): string {
    const rawKey = `${uuid}-${clientUuid}-${createdAt.toISOString()}`;
    return `k_${crypto.createHash("sha256").update(rawKey).digest("hex")}`;
  }
}

export const defineApiKeyModel = async (sequelize: Sequelize) => {
  ApiKey.init(
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        unique: true,
        allowNull: false,
        primaryKey: true,
      },
      uuid: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        allowNull: false,
        unique: true,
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
      key: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
      },
    },
    {
      sequelize,
      tableName: TableNames.API_KEYS,
      timestamps: true, // Enables createdAt and updatedAt
      paranoid: true, // Enables soft delete (deletedAt field)
      hooks: {
        beforeValidate: async (apiKey: ApiKey) => {
          if (apiKey.isNewRecord && !apiKey.key) {
            apiKey.setDataValue(
              "key",
              ApiKey.generateKey(
                apiKey.uuid ?? crypto.randomUUID(),
                apiKey.clientUuid,
                new Date()
              )
            );
          }
        },
      },
    }
  );

  return ApiKey;
};

// Define association
export const defineApiKeyAssociations = async () => {
  ApiKey.belongsTo(Client, { foreignKey: "clientUuid", as: "client" });
};
