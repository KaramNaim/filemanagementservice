import { DataTypes, Sequelize, Model } from "sequelize";
import bcrypt from "bcryptjs";
import { TableNames, UserType } from "../constants";

export class User extends Model {
  public id!: number;
  public uuid!: string;
  public name!: string;
  public email!: string;
  public password!: string;
  public type!: string;

  public static async comparePassword(
    inputPassword: string,
    storedHash: string
  ) {
    return await bcrypt.compare(inputPassword, storedHash);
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
      email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: {
          isEmail: true, // Ensures valid email format
        },
      },
      password: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      type: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: UserType.EXTERNAL,
      },
    },
    {
      sequelize,
      tableName: TableNames.USERS,
      timestamps: true, // Enables createdAt and updatedAt
      paranoid: true, // Enables soft delete (deletedAt field)
      hooks: {
        beforeCreate: async (user: User) => {
          const hashedPassword = await bcrypt.hash(
            user.dataValues.password,
            10
          );
          user.setDataValue("password", hashedPassword);
        },
      },
    }
  );
};
