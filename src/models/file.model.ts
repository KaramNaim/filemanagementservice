import { DataTypes, Sequelize, Model } from "sequelize";
import {
  StorageProvider,
  Visibility,
  TableNames,
  FileType,
} from "../constants";

export class File extends Model {
  public id!: number;
  public uuid!: string;
  public isDeleted!: boolean;
  public deletedAt!: Date | null;
  public path!: string;
  public fullPath!: string;
  public originalName!: string;
  public size!: number;
  public mimeType!: string;
  public type!: FileType;
  public metadata!: object;
  public checksum!: string;
  public storageProvider!: string;
  public visibility!: number;
  public expiresAt!: Date | null;
  public userId!: string;
  public isEncrypted!: boolean;
  public encryptionKeyId!: string | null;
  public isDownloadable!: boolean;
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
      path: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      fullPath: {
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
      metadata: {
        type: DataTypes.JSONB,
        allowNull: true,
      },
      checksum: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      storageProvider: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: StorageProvider.S3,
      },
      visibility: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: Visibility.PRIVATE,
      },
      expiresAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      userId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: TableNames.USERS,
          key: "uuid",
        },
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
      isDownloadable: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true, // Default to downloadable
      },
      isDeleted: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      deletedAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      sequelize,
      tableName: TableNames.FILES,
      timestamps: true, // Enables createdAt and updatedAt
      paranoid: true, // Enables soft delete (deletedAt field)
      indexes: [
        {
          unique: true,
          fields: ["checksum", "userId"], // Allow duplicate checksums but only for different users
        },
      ],
    }
  );
};
