const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Payment = sequelize.define('Payment', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  fee_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  amount: {
    type: DataTypes.FLOAT,
    allowNull: false,
  },
  payment_date: {
    type: DataTypes.DATE,
    allowNull: false,
  },
  payment_method: {
    type: DataTypes.ENUM('cash', 'card', 'bank_transfer', 'online'),
    allowNull: false,
  },
  transaction_id: {
    type: DataTypes.STRING(100),
  },
  receipt_number: {
    type: DataTypes.STRING(50),
    unique: true,
  },
}, {
  tableName: 'payments',
});

module.exports = Payment;
