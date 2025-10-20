'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Add Christmas promotional fields to Products table
    await queryInterface.addColumn('Products', 'isChristmasSpecial', {
      type: Sequelize.BOOLEAN,
      defaultValue: false,
      allowNull: false
    });

    await queryInterface.addColumn('Products', 'christmasDiscount', {
      type: Sequelize.DECIMAL(5, 2),
      defaultValue: 0.00,
      allowNull: true
    });

    await queryInterface.addColumn('Products', 'christmasCategory', {
      type: Sequelize.STRING,
      allowNull: true
    });

    await queryInterface.addColumn('Products', 'christmasStartDate', {
      type: Sequelize.DATE,
      allowNull: true
    });

    await queryInterface.addColumn('Products', 'christmasEndDate', {
      type: Sequelize.DATE,
      allowNull: true
    });

    await queryInterface.addColumn('Products', 'targetAgeGroup', {
      type: Sequelize.STRING,
      allowNull: true
    });

    await queryInterface.addColumn('Products', 'bundleEligible', {
      type: Sequelize.BOOLEAN,
      defaultValue: false,
      allowNull: false
    });

    // Add Christmas promotional campaigns table
    await queryInterface.createTable('ChristmasPromotions', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      name: {
        type: Sequelize.STRING,
        allowNull: false
      },
      description: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      discountType: {
        type: Sequelize.ENUM('percentage', 'fixed', 'bundle'),
        allowNull: false
      },
      discountValue: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false
      },
      minPurchaseAmount: {
        type: Sequelize.DECIMAL(10, 2),
        defaultValue: 0.00
      },
      maxDiscountAmount: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
      },
      startDate: {
        type: Sequelize.DATE,
        allowNull: false
      },
      endDate: {
        type: Sequelize.DATE,
        allowNull: false
      },
      isActive: {
        type: Sequelize.BOOLEAN,
        defaultValue: true
      },
      targetAgeGroup: {
        type: Sequelize.STRING,
        allowNull: true
      },
      usageLimit: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      usageCount: {
        type: Sequelize.INTEGER,
        defaultValue: 0
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false
      }
    });

    // Add Christmas bundle offers table
    await queryInterface.createTable('ChristmasBundles', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      name: {
        type: Sequelize.STRING,
        allowNull: false
      },
      description: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      bundleType: {
        type: Sequelize.ENUM('buy_x_get_y', 'fixed_bundle', 'percentage_off'),
        allowNull: false
      },
      requiredQuantity: {
        type: Sequelize.INTEGER,
        defaultValue: 1
      },
      freeQuantity: {
        type: Sequelize.INTEGER,
        defaultValue: 0
      },
      bundlePrice: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
      },
      discountPercentage: {
        type: Sequelize.DECIMAL(5, 2),
        allowNull: true
      },
      startDate: {
        type: Sequelize.DATE,
        allowNull: false
      },
      endDate: {
        type: Sequelize.DATE,
        allowNull: false
      },
      isActive: {
        type: Sequelize.BOOLEAN,
        defaultValue: true
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false
      }
    });

    // Add Christmas bundle products junction table
    await queryInterface.createTable('ChristmasBundleProducts', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      bundleId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'ChristmasBundles',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      productId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'Products',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      quantity: {
        type: Sequelize.INTEGER,
        defaultValue: 1
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false
      }
    });
  },

  down: async (queryInterface, Sequelize) => {
    // Remove Christmas promotional fields from Products table
    await queryInterface.removeColumn('Products', 'isChristmasSpecial');
    await queryInterface.removeColumn('Products', 'christmasDiscount');
    await queryInterface.removeColumn('Products', 'christmasCategory');
    await queryInterface.removeColumn('Products', 'christmasStartDate');
    await queryInterface.removeColumn('Products', 'christmasEndDate');
    await queryInterface.removeColumn('Products', 'targetAgeGroup');
    await queryInterface.removeColumn('Products', 'bundleEligible');

    // Drop Christmas promotional tables
    await queryInterface.dropTable('ChristmasBundleProducts');
    await queryInterface.dropTable('ChristmasBundles');
    await queryInterface.dropTable('ChristmasPromotions');
  }
};