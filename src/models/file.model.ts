import { DataTypes, Sequelize, Model } from "sequelize";
import { getFilePrivateURL } from "../utils/s3-buckets";
import { Client, S3Bucket } from ".";
import {
  StorageProvider,
  Visibility,
  TableNames,
  FileType,
} from "../constants";

export class File extends Model {
  public id!: number;
  public uuid!: string;
  public key!: string;
  public clientUuid!: string;
  public providerUuid!: string;
  public url!: string;
  public publicUrl!: string;
  public privateUrl!: string;

  public storageProvider!: string;
  public path!: string; // path to file in storage

  public originalName!: string;
  public size!: number;
  public mimeType!: string;
  public extension!: string;
  public type!: FileType;

  public metadata!: object;
  public isDownloadable!: boolean;
  public visibility!: number;
  public expiresAt!: Date | null;

  public encryptionKeyId!: string | null;
  public isEncrypted!: boolean;

  public checksum!: string;

  // Define the method to get the correct URL
  public async getUrl(): Promise<string> {
    const file = this.toJSON();
    if (file.visibility === Visibility.PUBLIC) {
      return file.publicUrl;
    }

    // Assuming you have `getFilePrivateURL` defined somewhere
    return getFilePrivateURL({
      bucketName: file.s3Bucket?.name, // Use alias from association
      key: file.key
    });
  }

  public async toJSONWithUrl(): Promise<any> {
    const json = this.toJSON();
    json.url = await this.getUrl();
    return json;
  }
}

export const defineFileModel = async (sequelize: Sequelize) => {
  File.init(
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
      clientUuid: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: TableNames.CLIENTS,
          key: "uuid",
        },
      },
      providerUuid: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: TableNames.S3BUCKETS,
          key: "uuid",
        },
      },
      key: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      url: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      publicUrl: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      privateUrl: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      storageProvider: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: StorageProvider.S3,
      },
      path: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      originalName: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      size: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      type: {
        type: DataTypes.ENUM(...Object.values(FileType)),
        allowNull: false,
      },
      mimeType: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      extension: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      metadata: {
        type: DataTypes.JSONB,
        allowNull: true,
      },
      visibility: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: Visibility.PRIVATE,
      },
      isDownloadable: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true, // Default to downloadable
      },
      expiresAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      isEncrypted: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false, // Default to unencrypted
      },
      encryptionKeyId: {
        type: DataTypes.STRING,
        allowNull: true, // Only required if `isEncrypted` is true
      },
      checksum: {
        type: DataTypes.STRING,
        allowNull: false,
      },
    },
    {
      sequelize,
      tableName: TableNames.FILES,
      timestamps: true, // Enables createdAt and updatedAt
      paranoid: true, // Enables soft delete (deletedAt field)
      // indexes: [
      //   {
      //     unique: true,
      //     fields: ["checksum", "clientUuid"], // Allow duplicate checksums but only for different clients
      //   },
      // ],
    }
  );
};

// Define association
export const defineFileAssociations = async () => {
  File.belongsTo(Client, { foreignKey: "clientUuid", as: "client" });
  File.belongsTo(S3Bucket, { foreignKey: "providerUuid", as: "s3Bucket" });
};
