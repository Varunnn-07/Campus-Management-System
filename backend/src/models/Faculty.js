const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Faculty = sequelize.define('Faculty', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    unique: true,
  },
  employee_id: {
    type: DataTypes.STRING(20),
    allowNull: false,
    unique: true,
  },
  department: {
    type: DataTypes.STRING(100),
    allowNull: false,
  },
  designation: {
    type: DataTypes.STRING(100),
    allowNull: false,
  },
  specialization: {
    type: DataTypes.STRING(200),
  },
  phone: {
    type: DataTypes.STRING(15),
  },
  joining_date: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  qualification: {
    type: DataTypes.STRING(200),
  },
}, {
  tableName: 'faculty',
});

module.exports = Faculty;
