/*
 * Copyright (c) 2014-2024 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

/* jslint node: true */
import {
  Model,
  type InferAttributes,
  type InferCreationAttributes,
  DataTypes,
  type CreationOptional,
  type Sequelize
} from 'sequelize'

class Rating extends Model<
InferAttributes<Rating>,
InferCreationAttributes<Rating>
> {
  declare id: CreationOptional<number>
  declare ProductId: number
  declare UserId: number
  declare rating: number
  declare createdAt: CreationOptional<Date>
}

const RatingModelInit = (sequelize: Sequelize) => {
  Rating.init(
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      ProductId: {
        type: DataTypes.INTEGER,
        allowNull: false
      },
      UserId: {
        type: DataTypes.INTEGER,
        allowNull: false
      },
      rating: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
          min: 1,
          max: 5
        }
      },
      createdAt: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
      }
    },
    {
      tableName: 'Ratings',
      sequelize,
      updatedAt: false
    }
  )
}

export { Rating as RatingModel, RatingModelInit }
