const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Student = sequelize.define('Student', {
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
  roll_number: {
    type: DataTypes.STRING(20),
    allowNull: false,
    unique: true,
  },
  department: {
    type: DataTypes.STRING(100),
    allowNull: false,
  },
  semester: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: { min: 1, max: 8 },
  },
  admission_date: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  date_of_birth: {
    type: DataTypes.DATEONLY,
  },
  phone: {
    type: DataTypes.STRING(15),
  },
  address: {
    type: DataTypes.TEXT,
  },
  guardian_name: {
    type: DataTypes.STRING(100),
  },
  guardian_phone: {
    type: DataTypes.STRING(15),
  },
}, {
  tableName: 'students',
});

module.exports = Student;
