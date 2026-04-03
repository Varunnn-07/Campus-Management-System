const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const CourseAssignment = sequelize.define('CourseAssignment', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  course_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  faculty_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  academic_year: {
    type: DataTypes.STRING(9),
    allowNull: false,
  },
}, {
  tableName: 'course_assignments',
});

module.exports = CourseAssignment;
