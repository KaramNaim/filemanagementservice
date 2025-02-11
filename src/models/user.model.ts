
import { DataTypes, Sequelize, Model } from "sequelize";
import crypto from "crypto";
import { TableNames, UserType } from "../constants";

export class User extends Model {

  public id!: number;
  public uuid!: string;
  public name!: string;
  public type!: string;
  public apiKey!: string;
  public isDeleted!: boolean;
  public deletedAt!: Date | null;
    /**
   * Generates an API key based on the user's uuid and created date.
   */
    public static generateApiKey(uuid: string, createdAt: Date): string {
      const rawKey = `${uuid}-${createdAt.toISOString()}`;
      return `k_${crypto.createHash("sha256").update(rawKey).digest("hex")}`;
    }
}

export const defineUserModel = async (sequelize: Sequelize) => {
    return User.init(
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
      type: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: UserType.EXTERNAL,
      },
      apiKey: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        defaultValue: function () {
          const rawKey = `${crypto.randomUUID()}-${(new Date()).toISOString()}`;
          return `k_${crypto.createHash("sha256").update(rawKey).digest("hex")}`;
        },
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
      tableName: TableNames.USERS,
      timestamps: true, // Enables createdAt and updatedAt
      paranoid: true, // Enables soft delete (deletedAt field)
      hooks: {
        beforeValidate: async (user: User) => {
          if (user.isNewRecord && !user.apiKey) {
            user.apiKey = User.generateApiKey(user.uuid ?? crypto.randomUUID(), new Date());
          }
        },
      },
    }
  );
};
